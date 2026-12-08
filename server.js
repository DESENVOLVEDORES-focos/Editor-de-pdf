'use strict';
/**
 * Servidor estático mínimo (sem dependências) para o visualizador.
 *
 * A raiz "/" entrega o index.html, que abre o PDF no visualizador com PDF.js
 * (arquivo em assets/portfolio-capa.pdf).
 *
 * Além dos arquivos, existe UMA rota de consulta — /api/pdf-info — que informa
 * a versão do PDF (mtime + tamanho + ETag). O visualizador usa essa rota para
 * detectar quando o documento foi regravado e recarregá-lo automaticamente.
 * A leitura do PDF em si continua sendo um GET estático, com ETag/304.
 *
 *   npm run dev   →  http://localhost:3000
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const PDF_FILE = path.join(ROOT, 'assets', 'portfolio-capa.pdf');

/** versão do PDF: muda quando o arquivo é regravado */
function pdfVersion(stat) {
  return {
    mtimeMs: Math.round(stat.mtimeMs),
    size: stat.size,
    etag: `"${stat.size.toString(16)}-${Math.round(stat.mtimeMs).toString(16)}"`,
    file: path.relative(ROOT, PDF_FILE),
    time: new Date(stat.mtimeMs).toISOString(),
  };
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
  res.end(body);
}

function serveFile(req, res, filePath) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      send(res, 404, 'Arquivo não encontrado.');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const isPdf = ext === '.pdf';
    const etag = `"${stat.size.toString(16)}-${Math.round(stat.mtimeMs).toString(16)}"`;

    // ETag forte por conteúdo/tamanho: evita servir uma versão antiga do cache
    if (isPdf) {
      const ifNoneMatch = req.headers['if-none-match'];
      if (ifNoneMatch && ifNoneMatch === etag) {
        res.writeHead(304, {
          ETag: etag,
          'Cache-Control': 'no-cache',
          'Last-Modified': new Date(stat.mtimeMs).toUTCString(),
        });
        res.end();
        return;
      }
    }

    res.writeHead(200, {
      'Content-Type': TYPES[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
      // o PDF pode ser aberto inline; os demais arquivos também
      'Content-Disposition': 'inline',
      ...(isPdf
        ? { ETag: etag, 'Last-Modified': new Date(stat.mtimeMs).toUTCString() }
        : {}),
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, 'Método não permitido.', { Allow: 'GET, HEAD' });
    return;
  }

  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    send(res, 400, 'Requisição inválida.');
    return;
  }

  // rota de consulta: versão atual do PDF (para a atualização automática)
  if (urlPath === '/api/pdf-info') {
    fs.stat(PDF_FILE, (err, stat) => {
      const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' };
      if (err || !stat.isFile()) {
        res.writeHead(503, headers);
        res.end(JSON.stringify({ ok: false, error: 'PDF indisponível' }));
        return;
      }
      res.writeHead(200, headers);
      res.end(JSON.stringify({ ok: true, ...pdfVersion(stat) }));
    });
    return;
  }

  if (urlPath === '/') urlPath = '/index.html';

  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT, safePath);

  // impede sair da raiz do projeto
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    send(res, 403, 'Acesso negado.');
    return;
  }

  serveFile(req, res, filePath);
});

server.listen(PORT, HOST, () => {
  console.log(`Visualizador no ar em http://localhost:${PORT} (index.html → assets/portfolio-capa.pdf)`);
});

// encerramento limpo (Ctrl+C e gerenciador de processos)
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  });
}
