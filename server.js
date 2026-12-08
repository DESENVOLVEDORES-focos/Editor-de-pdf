'use strict';
/**
 * Servidor estático mínimo (sem dependências) para visualizar a entrega.
 *
 * A entrega do projeto é um único PDF. Este servidor existe apenas para o
 * preview: a raiz "/" devolve o próprio PDF (Content-Type: application/pdf),
 * que o navegador exibe no visualizador tradicional de documentos.
 * Não há HTML, navegação, botões ou JavaScript no conteúdo servido.
 *
 *   npm run dev   →  http://localhost:3000
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const PDF_FILE = path.join(ROOT, 'assets', 'portfolio-capa.pdf');

const TYPES = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function serveFile(res, filePath, { inline = false } = {}) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Arquivo não encontrado.');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const name = path.basename(filePath);
    res.writeHead(200, {
      'Content-Type': TYPES[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${name}"`,
      'Cache-Control': 'no-cache',
    });
    if (res.req && res.req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Método não permitido.');
    return;
  }

  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Requisição inválida.');
    return;
  }

  // raiz e rota do documento: devolvem o PDF para o visualizador do navegador
  if (urlPath === '/' || urlPath === '/index.html' || urlPath === '/portfolio-capa.pdf') {
    serveFile(res, PDF_FILE, { inline: true });
    return;
  }

  // assets estáticos (fontes, imagens) — apenas leitura
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT, safePath);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Acesso negado.');
    return;
  }

  serveFile(res, filePath, { inline: true });
});

server.listen(PORT, HOST, () => {
  console.log(`PDF disponível em http://localhost:${PORT} (${path.relative(ROOT, PDF_FILE)})`);
});

// encerramento limpo (necessário para Ctrl+C e para o gerenciador de processos)
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  });
}
