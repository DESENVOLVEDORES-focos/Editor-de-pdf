'use strict';
/**
 * Ponte entre o desenho em canvas 2D (SKIA) e o gerador de PDF (PDFKit).
 *
 * O objetivo é ter um PDF realmente vetorial: textos como texto (fontes
 * embutidas e selecionáveis) e formas como vetores — nada de imagem achatada.
 *
 * O `tools/cover.js` roda em dois "modos":
 *   1. MEDIÇÃO — desenha num canvas SKIA real; serve para tamanhos/larguras.
 *   2. EMISSÃO — desenha no contexto 2D-compatível abaixo, que traduz cada
 *                chamada para comandos do PDFKit (já embutido no projeto).
 */
const path = require('path');
const Canvas = require('./canvas-lib');
const { createCanvas, GlobalFonts } = Canvas;
const PDFDocument = require('../vendor/pdfkit');
const FONT_DATA = require('./font-files');

const TWO_PI = Math.PI * 2;

/* ------------------------------------------------------------------ */
/* métricas (modo medição)                                             */
/* ------------------------------------------------------------------ */

const metricsCache = new Map();
let metricsCtx = null;

function registerFonts() {
  for (const [alias, file] of Object.entries(FONT_DATA.files)) {
    GlobalFonts.registerFromPath(path.join(FONT_DATA.dir, file), alias);
  }
}

function metricsContext() {
  if (metricsCtx) return metricsCtx;
  registerFonts();
  metricsCtx = createCanvas(16, 16).getContext('2d');
  return metricsCtx;
}

function parseFont(font) {
  const m = /^([\d.]+)px\s+(\S+)$/.exec(font);
  if (!m) throw new Error(`Fonte inválida: ${font}`);
  return { size: parseFloat(m[1]), alias: m[2] };
}

/** Largura real de um texto (medida no canvas SKIA). */
function measureText(text, font) {
  const key = `${font}|${text}`;
  const cached = metricsCache.get(key);
  if (cached != null) return cached;
  const ctx = metricsContext();
  const { size, alias } = parseFont(font);
  ctx.font = `${size}px ${alias}`;
  const w = ctx.measureText(String(text)).width;
  metricsCache.set(key, w);
  return w;
}

/* ------------------------------------------------------------------ */
/* cores                                                               */
/* ------------------------------------------------------------------ */

function parseColor(input) {
  if (typeof input !== 'string') return { r: 0, g: 0, b: 0, a: 1 };
  const s = input.trim();
  let m;

  if ((m = /^#([0-9a-f]{3})$/i.exec(s))) {
    return {
      r: parseInt(m[1][0] + m[1][0], 16),
      g: parseInt(m[1][1] + m[1][1], 16),
      b: parseInt(m[1][2] + m[1][2], 16),
      a: 1,
    };
  }
  if ((m = /^#([0-9a-f]{6,8})$/i.exec(s))) {
    const n = m[1];
    return {
      r: parseInt(n.slice(0, 2), 16),
      g: parseInt(n.slice(2, 4), 16),
      b: parseInt(n.slice(4, 6), 16),
      a: n.length === 8 ? parseInt(n.slice(6, 8), 16) / 255 : 1,
    };
  }
  if ((m = /^rgba?\(([^)]+)\)$/i.exec(s))) {
    const parts = m[1]
      .split(/[,/\s]+/)
      .filter(Boolean)
      .map(Number);
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  }
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (s === 'white') return { r: 255, g: 255, b: 255, a: 1 };
  if (s === 'black') return { r: 0, g: 0, b: 0, a: 1 };
  return { r: 0, g: 0, b: 0, a: 1 };
}

/* ------------------------------------------------------------------ */
/* matriz 2D                                                           */
/* ------------------------------------------------------------------ */

function multiply(m, n) {
  return {
    a: m.a * n.a + m.c * n.b,
    b: m.b * n.a + m.d * n.b,
    c: m.a * n.c + m.c * n.d,
    d: m.b * n.c + m.d * n.d,
    e: m.a * n.e + m.c * n.f + m.e,
    f: m.b * n.e + m.d * n.f + m.f,
  };
}

/* ------------------------------------------------------------------ */
/* gradientes radializados como imagem (apenas halos decorativos)      */
/* ------------------------------------------------------------------ */

const gradientCache = new Map();

function gradientPng(gradient, w, h) {
  const key = JSON.stringify([
    gradient.stops,
    Math.round(w),
    Math.round(h),
  ]);
  if (gradientCache.has(key)) return gradientCache.get(key);

  // desenha em 96 px e deixa o visualizador suavizar na escala final
  const scale = 96 / Math.max(w, h);
  const cw = Math.max(8, Math.round(w * scale));
  const ch = Math.max(8, Math.round(h * scale));
  const canvas = createCanvas(cw, ch);
  const ctx = canvas.getContext('2d');

  let fill;
  if (gradient.__type === 'radial') {
    const k = cw / w;
    fill = ctx.createRadialGradient(
      (gradient.x0 - gradient.__ox) * k,
      (gradient.y0 - gradient.__oy) * k,
      gradient.r0 * k,
      (gradient.x1 - gradient.__ox) * k,
      (gradient.y1 - gradient.__oy) * k,
      gradient.r1 * k
    );
  } else {
    fill = ctx.createLinearGradient(0, 0, 0, ch);
  }
  for (const s of gradient.stops) fill.addColorStop(s.stop, s.color);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, cw, ch);

  const png = canvas.toBuffer('image/png');
  gradientCache.set(key, png);
  return png;
}

/* ------------------------------------------------------------------ */
/* contexto de emissão (canvas 2D -> PDFKit)                           */
/* ------------------------------------------------------------------ */

class PdfContext {
  constructor(doc, fontMap) {
    this.doc = doc;
    this.fontMap = fontMap;
    this.m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    this.stack = [];

    this.font = '12px J4';
    this.fontSize = 12;
    this.textAlign = 'left';
    this.textBaseline = 'alphabetic';

    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.lineCap = 'butt';
    this.lineJoin = 'miter';
    this.globalAlpha = 1;
    this._dash = null;
    this._dashPhase = 0;
    this.path = [];

    this.shadowBlur = 0;
    this.shadowColor = 'transparent';
    this.shadowOffsetY = 0;
    this.shadowOffsetX = 0;
  }

  /* ------------------------------ estado ---------------------------- */

  save() {
    this.doc.save();
    this.stack.push({
      m: { ...this.m },
      font: this.font,
      fontSize: this.fontSize,
      textAlign: this.textAlign,
      textBaseline: this.textBaseline,
      fillStyle: this.fillStyle,
      strokeStyle: this.strokeStyle,
      lineWidth: this.lineWidth,
      lineCap: this.lineCap,
      lineJoin: this.lineJoin,
      globalAlpha: this.globalAlpha,
      dash: this._dash,
      dashPhase: this._dashPhase,
      shadowBlur: this.shadowBlur,
      shadowColor: this.shadowColor,
      shadowOffsetY: this.shadowOffsetY,
    });
  }

  restore() {
    this.doc.restore();
    const s = this.stack.pop();
    if (s) Object.assign(this, s);
  }

  /* --------------------------- transformações ----------------------- */

  setTransform(a, b, c, d, e, f) {
    this.m = { a, b, c, d, e, f };
    this.doc.transform(a, b, c, d, e, f);
  }

  transform(a, b, c, d, e, f) {
    this.m = multiply(this.m, { a, b, c, d, e, f });
    this.doc.transform(a, b, c, d, e, f);
  }

  translate(x, y) {
    this.m = multiply(this.m, { a: 1, b: 0, c: 0, d: 1, e: x, f: y });
    this.doc.translate(x, y);
  }

  rotate(angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    this.m = multiply(this.m, { a: c, b: s, c: -s, d: c, e: 0, f: 0 });
    this.doc.rotate((angle * 180) / Math.PI);
  }

  scale(x, y = x) {
    this.m = multiply(this.m, { a: x, b: 0, c: 0, d: y, e: 0, f: 0 });
    this.doc.scale(x, y);
  }

  /**
   * As transformações são aplicadas pelo próprio PDFKit (doc.translate/rotate/
   * scale), que emite `cm` no stream; os pontos seguem em coordenadas de
   * usuário. A matriz `m` é mantida apenas para consulta.
   */
  _pt(x, y) {
    return { x, y };
  }

  /* ------------------------------- estilos --------------------------- */

  setLineDash(arr) {
    if (!arr || !arr.length) {
      this._dash = null;
      this.doc.undash();
      return;
    }
    this._dash = arr.slice(0, 2);
    this.doc.dash(this._dash[0], { space: this._dash[1] || 0, phase: this._dashPhase });
  }

  set font(value) {
    this.setFont(value);
  }

  get font() {
    return this._font || '12px J4';
  }

  setFont(font) {
    const { size, alias } = parseFont(font);
    this._font = `${size}px ${alias}`;
    this.fontSize = size;
    this._alias = alias;
  }

  /* -------------------------------- texto ---------------------------- */

  measureText(text) {
    return { width: measureText(String(text), this.font) };
  }

  _alignOffset(text) {
    const w = measureText(String(text), this.font);
    if (this.textAlign === 'center') return -w / 2;
    if (this.textAlign === 'right' || this.textAlign === 'end') return -w;
    return 0;
  }

  fillText(text, x, y) {
    const str = String(text);
    if (!str.length) return;
    const psName = this.fontMap[this._alias];
    if (!psName) throw new Error(`Fonte não registrada: ${this._alias}`);

    const f = parseColor(this.fillStyle);
    const pt = this._pt(x + this._alignOffset(str), y);

    this.doc.save();
    this.doc.font(psName);
    this.doc.fontSize(this.fontSize);
    this.doc.fillColor([f.r, f.g, f.b], f.a * this.globalAlpha);
    this.doc.text(str, pt.x, pt.y, { lineBreak: false, baseline: 'alphabetic' });
    this.doc.restore();
  }

  strokeText(text, x, y) {
    // usado apenas no desenho do título (contorno opcional) — não necessário
  }

  /* ------------------------------- caminhos -------------------------- */

  beginPath() {
    this.path = [];
  }

  closePath() {
    this.path.push({ t: 'Z' });
  }

  moveTo(x, y) {
    this.path.push({ t: 'M', x, y });
  }

  lineTo(x, y) {
    this.path.push({ t: 'L', x, y });
  }

  bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
    this.path.push({ t: 'C', c1x, c1y, c2x, c2y, x, y });
  }

  quadraticCurveTo(cx, cy, x, y) {
    this.path.push({ t: 'Q', cx, cy, x, y });
  }

  arcTo(x1, y1, x2, y2, r) {
    this.path.push({ t: 'A', x1, y1, x2, y2, r });
  }

  rect(x, y, w, h) {
    this.path.push({ t: 'R', x, y, w, h });
  }

  arc(cx, cy, r, start, end, anticlockwise = false) {
    this.path.push({ t: 'ARC', cx, cy, r, start, end, anticlockwise: !!anticlockwise });
  }

  /* --------------------- emissão dos caminhos ------------------------ */

  _emitPath() {
    const doc = this.doc;
    const p = (x, y) => this._pt(x, y);
    let cur = null;
    let start = null;
    let hasGeometry = false;

    const bezierArc = (cx, cy, r, a0, sweep) => {
      const segs = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2)));
      const segSweep = sweep / segs;
      const k = (4 / 3) * Math.tan(segSweep / 4);
      let a = a0;
      for (let i = 0; i < segs; i++) {
        const a1 = a + segSweep;
        const c1 = p(cx + Math.cos(a) * r - Math.sin(a) * r * k, cy + Math.sin(a) * r + Math.cos(a) * r * k);
        const c2 = p(cx + Math.cos(a1) * r + Math.sin(a1) * r * k, cy + Math.sin(a1) * r - Math.cos(a1) * r * k);
        const e = p(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
        doc.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, e.x, e.y);
        a = a1;
      }
    };

    for (const cmd of this.path) {
      switch (cmd.t) {
        case 'M': {
          const q = p(cmd.x, cmd.y);
          doc.moveTo(q.x, q.y);
          cur = { x: cmd.x, y: cmd.y };
          start = cur;
          hasGeometry = true;
          break;
        }
        case 'L': {
          const q = p(cmd.x, cmd.y);
          doc.lineTo(q.x, q.y);
          cur = { x: cmd.x, y: cmd.y };
          hasGeometry = true;
          break;
        }
        case 'C': {
          const a = p(cmd.c1x, cmd.c1y);
          const b = p(cmd.c2x, cmd.c2y);
          const c = p(cmd.x, cmd.y);
          doc.bezierCurveTo(a.x, a.y, b.x, b.y, c.x, c.y);
          cur = { x: cmd.x, y: cmd.y };
          hasGeometry = true;
          break;
        }
        case 'Q': {
          const c1 = p(cmd.cx, cmd.cy);
          const c3 = p(cmd.x, cmd.y);
          doc.bezierCurveTo(c1.x, c1.y, c1.x, c1.y, c3.x, c3.y);
          cur = { x: cmd.x, y: cmd.y };
          hasGeometry = true;
          break;
        }
        case 'R': {
          const rotated = Math.abs(this.m.b) > 1e-9 || Math.abs(this.m.c) > 1e-9;
          if (rotated) {
            const pts = [
              p(cmd.x, cmd.y),
              p(cmd.x + cmd.w, cmd.y),
              p(cmd.x + cmd.w, cmd.y + cmd.h),
              p(cmd.x, cmd.y + cmd.h),
            ];
            doc.moveTo(pts[0].x, pts[0].y);
            doc.lineTo(pts[1].x, pts[1].y);
            doc.lineTo(pts[2].x, pts[2].y);
            doc.lineTo(pts[3].x, pts[3].y);
            doc.closePath();
          } else {
            const a = p(cmd.x, cmd.y);
            doc.rect(a.x, a.y, Math.abs(this.m.a * cmd.w), Math.abs(this.m.d * cmd.h));
          }
          cur = { x: cmd.x + cmd.w, y: cmd.y + cmd.h };
          start = start || { x: cmd.x, y: cmd.y };
          hasGeometry = true;
          break;
        }
        case 'ARC': {
          let sweep = cmd.end - cmd.start;
          if (Math.abs(sweep) > TWO_PI) sweep = sweep > 0 ? TWO_PI : -TWO_PI;
          else if (!cmd.anticlockwise && sweep < 0) sweep += TWO_PI;
          else if (cmd.anticlockwise && sweep > 0) sweep -= TWO_PI;

          const sx = cmd.cx + Math.cos(cmd.start) * cmd.r;
          const sy = cmd.cy + Math.sin(cmd.start) * cmd.r;
          const q = p(sx, sy);
          doc.moveTo(q.x, q.y);
          bezierArc(cmd.cx, cmd.cy, cmd.r, cmd.start, sweep);

          hasGeometry = true;
          cur = { x: cmd.cx + Math.cos(cmd.end) * cmd.r, y: cmd.cy + Math.sin(cmd.end) * cmd.r };
          start = start || { x: sx, y: sy };
          break;
        }
        case 'A': {
          if (!cur) break;
          const r = Math.abs(cmd.r);
          const v1 = { x: cur.x - cmd.x1, y: cur.y - cmd.y1 };
          const v2 = { x: cmd.x2 - cmd.x1, y: cmd.y2 - cmd.y1 };
          const n1 = Math.hypot(v1.x, v1.y) || 1;
          const n2 = Math.hypot(v2.x, v2.y) || 1;
          const u1 = { x: v1.x / n1, y: v1.y / n1 };
          const u2 = { x: v2.x / n2, y: v2.y / n2 };
          const cos = Math.max(-1, Math.min(1, u1.x * u2.x + u1.y * u2.y));
          const theta = Math.acos(cos);
          const t = r / Math.tan(theta / 2 || Math.PI / 2);
          const p1 = { x: cmd.x1 + u1.x * t, y: cmd.y1 + u1.y * t };
          const p2 = { x: cmd.x1 + u2.x * t, y: cmd.y1 + u2.y * t };

          const q1 = p(p1.x, p1.y);
          doc.lineTo(q1.x, q1.y);

          if (theta > 0.01 && Number.isFinite(t)) {
            const aStart = Math.atan2(p1.y - cmd.y1, p1.x - cmd.x1);
            const aEnd = Math.atan2(p2.y - cmd.y1, p2.x - cmd.x1);
            let sweep = aEnd - aStart;
            if (Math.abs(sweep) > Math.PI) sweep += sweep > 0 ? -TWO_PI : TWO_PI;
            bezierArc(cmd.x1, cmd.y1, r, aStart, sweep);
          }
          cur = p2;
          start = start || p1;
          hasGeometry = true;
          break;
        }
        case 'Z': {
          doc.closePath();
          if (start) cur = start;
          break;
        }
        default:
          break;
      }
    }
    return hasGeometry;
  }

  /* ------------------------- sombra suave ---------------------------- */

  _emitShadow(hardOnly = false) {
    if (!(this.shadowBlur > 0)) return;
    const sc = parseColor(this.shadowColor);
    if (sc.a <= 0) return;

    const doc = this.doc;
    const steps = 5;
    const spread = this.shadowBlur * 0.55;
    const dy = this.shadowOffsetY;

    doc.save();
    doc.translate(0, dy);
    for (let i = steps; i >= 1; i--) {
      const w = (spread * i) / steps;
      const alpha = (sc.a * 0.16) / steps;
      doc.save();
      doc.strokeColor([sc.r, sc.g, sc.b], alpha);
      doc.lineWidth(w * 2);
      doc.lineJoin('round');
      doc.lineCap('round');
      if (this._emitPath()) doc.stroke();
      doc.restore();
    }
    if (!hardOnly) {
      doc.fillColor([sc.r, sc.g, sc.b], sc.a * 0.55);
      if (this._emitPath()) doc.fill();
    }
    doc.restore();
  }

  /* ---------------------------- preenchimento ------------------------ */

  fill() {
    const doc = this.doc;
    const isGradient = this.fillStyle && typeof this.fillStyle === 'object';
    doc.save();
    if (!isGradient) this._emitShadow();
    if (isGradient) {
      const g = this.fillStyle;
      // caixa do caminho em coordenadas de usuário
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const c of this.path) {
        const pts = c.t === 'C'
          ? [[c.c1x, c.c1y], [c.c2x, c.c2y], [c.x, c.y]]
          : c.t === 'Q'
            ? [[c.cx, c.cy], [c.x, c.y]]
            : c.t === 'R'
              ? [[c.x, c.y], [c.x + c.w, c.y + c.h]]
              : c.t === 'ARC'
                ? [[c.cx - c.r, c.cy - c.r], [c.cx + c.r, c.cy + c.r]]
                : c.t === 'A'
                  ? [[c.x1, c.y1], [c.x2, c.y2]]
                  : c.t === 'M' || c.t === 'L'
                    ? [[c.x, c.y]]
                    : [];
        for (const [px, py] of pts) {
          minX = Math.min(minX, px);
          minY = Math.min(minY, py);
          maxX = Math.max(maxX, px);
          maxY = Math.max(maxY, py);
        }
      }
      if (Number.isFinite(minX)) {
        const w = maxX - minX;
        const h = maxY - minY;
        g.__ox = minX;
        g.__oy = minY;
        const png = gradientPng(g, w, h);
        const o = this._pt(minX, minY);
        doc.image(png, o.x, o.y, { width: Math.abs(this.m.a * w), height: Math.abs(this.m.d * h) });
      }
    } else {
      const f = parseColor(this.fillStyle);
      doc.fillColor([f.r, f.g, f.b], f.a * this.globalAlpha);
      if (this._emitPath()) doc.fill();
    }
    doc.restore();
    this.path = [];
  }

  stroke() {
    const doc = this.doc;
    const s = parseColor(this.strokeStyle);
    doc.save();
    doc.strokeColor([s.r, s.g, s.b], s.a * this.globalAlpha);
    doc.lineWidth(this.lineWidth);
    doc.lineCap(this.lineCap);
    doc.lineJoin(this.lineJoin);
    if (this._dash && this._dash.length) {
      doc.dash(this._dash[0], { space: this._dash[1] || 0, phase: this._dashPhase });
    } else {
      doc.undash();
    }
    if (this._emitPath()) doc.stroke();
    doc.restore();
    this.path = [];
  }

  fillRect(x, y, w, h) {
    this.beginPath();
    this.rect(x, y, w, h);
    this.fill();
  }

  strokeRect(x, y, w, h) {
    this.beginPath();
    this.rect(x, y, w, h);
    this.stroke();
  }

  clearRect() {}

  /* --------------------------- gradientes ---------------------------- */

  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    return {
      __type: 'radial',
      x0, y0, r0, x1, y1, r1,
      stops: [],
      addColorStop(stop, color) {
        this.stops.push({ stop, color });
      },
    };
  }

  createLinearGradient(x0, y0, x1, y1) {
    return {
      __type: 'linear',
      x0, y0, x1, y1,
      stops: [],
      addColorStop(stop, color) {
        this.stops.push({ stop, color });
      },
    };
  }

  createPattern() {
    return null;
  }

  /**
   * Desenha uma fotografia. `image` é o objeto do canvas (SKIA); o PDFKit
   * precisa do caminho do arquivo ou de um buffer — usamos o buffer original,
   * então as fotos entram exatamente como foram enviadas.
   */
  drawImage(image, x, y, w, h) {
    const doc = this.doc;
    const source = image && image.__source;
    if (!source) return;

    // escala real da matriz, mesmo com rotação aplicada
    const sx = Math.hypot(this.m.a, this.m.b) || 1;
    const sy = Math.hypot(this.m.c, this.m.d) || 1;

    const opts = {
      width: Math.abs(sx * w),
      height: Math.abs(sy * h),
    };

    const px = this._pt(x, y);
    doc.save();
    // o PDFKit ignora `opacity` em imagens: a transparência vem do
    // estado gráfico (ExtGState), aplicado antes de desenhar o XObject
    if (this.globalAlpha < 1) {
      const a = Math.max(0, Math.min(1, this.globalAlpha));
      if (typeof doc.opacity === 'function') doc.opacity(a);
    }
    doc.image(source, px.x, px.y, opts);
    doc.restore();
  }

  clip() {}
}

module.exports = {
  PdfContext,
  measureText,
  parseColor,
  registerFonts,
  createCanvas,
  PDFDocument,
  FONT_DATA,
  multiply,
};
