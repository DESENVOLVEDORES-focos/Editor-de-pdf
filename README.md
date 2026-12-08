# Portfólio — Turma do Integral 2

Estrutura:

```
index.html                  visualizador que abre o PDF (nada de site ao redor)
assets/portfolio-capa.pdf   a capa do portfólio (entrega principal)
```

**O documento é [`assets/portfolio-capa.pdf`](assets/portfolio-capa.pdf)** — uma
página, estática. O `index.html` existe apenas para exibi-lo.

Capa de apresentação do portfólio escolar da Turma do Integral 2, professora
**Maria José Amaral Ferreira**. Uma página A4, pronta para visualizar, imprimir
ou compartilhar.

## Sobre o arquivo

| Item | Detalhe |
| --- | --- |
| Formato | PDF 1.7, uma página, A4 (595 × 842 pt) |
| Conteúdo | 100% estático — sem links, botões, formulários, vídeos ou JavaScript |
| Tipos | Texto vetorial com fontes embutidas (selecionável e nítido em qualquer zoom) |
| Tamanho | ~130 KB |
| Impressão | A4 sem margens extras; as cores claras funcionam bem em papel comum |

Conferência do PDF: 1 página, 0 anotações/links, 5 fontes embutidas, nenhum
`/JavaScript`, `/AcroForm` ou `/OpenAction`.

## O que a capa traz

1. Cabeçalho discreto: “Portfólio Escolar” e o selo “Integral 2 · 2026”.
2. **PORTFÓLIO** em serifa editorial grande, com traço terracota feito à mão.
3. **TURMA DO INTEGRAL 2** em versalete espaçado.
4. Cartão da **professora Maria José Amaral Ferreira**, com selo de iniciais.
5. Frase inspiradora sobre aprendizagem, curiosidade e criatividade.
6. Rodapé com o ano letivo e a assinatura “Feito com carinho pela turma”.

Detalhes decorativos desenhados à mão: livro, estrela, lápis, folha, aviãozinho de
papel e brilhos — leves, escolares e sem aparência infantil.

Paleta: creme `#FDF8F2`, verde-floresta `#1E4B3E`, terracota `#CB7148`,
amarelo-sol `#EFB64B`, sálvia `#BBD2C2` e azul `#A6C7D0`.
Tipografia: **Fraunces** (títulos), **Plus Jakarta Sans** (textos) e **Caveat**
(assinatura à mão).

## Visualizar

```bash
npm run dev      # http://localhost:3000
```

O `index.html` carrega o PDF automaticamente no visualizador (PDF.js servido do
próprio projeto, sem CDN): página centralizada, nítida, com zoom
(automático / largura / página inteira / 25–300%), navegação entre páginas,
tela cheia, download e impressão. Nada é desenhado sobre o documento e não há
conteúdo de site ao redor — só a barra de ferramentas de visualização.

Atalhos: `+` / `-` zoom, `0` página inteira, setas ou PageUp/PageDown trocam de
página, `f` tela cheia, duplo clique alterna página inteira ↔ 100%,
Ctrl/⌘ + roda do mouse dá zoom.

O PDF também funciona isolado: abrir `assets/portfolio-capa.pdf` direto no
navegador mostra o documento no visualizador nativo.

## Regerar o PDF (opcional)

O PDF é vetorial, gerado por código, a partir de `tools/cover.js`.

```bash
npm install     # instala só a dependência de medição de texto
npm run build   # regrava assets/portfolio-capa.pdf
```

```
assets/fonts/          fontes usadas na capa (licença OFL)
assets/portfolio-capa.pdf   ← a entrega
tools/cover.js         layout da capa (textos, cores, posições)
tools/pdf-context.js   traduz o desenho para comandos vetoriais de PDF
tools/build-pdf.js     gera o PDF final
index.html             visualizador do PDF (barra de zoom, páginas, tela cheia)
styles.css             apenas a moldura do visualizador (nada sobre o documento)
viewer.js              carrega e renderiza o PDF com PDF.js
vendor/pdfjs/          PDF.js local (sem CDN)

server.js              servidor estático só para abrir o index.html
vendor/                gerador de PDF já incluído no projeto
```

Para trocar textos, cores ou o ano letivo, edite a constante `CONTENT` e as cores
em `tools/cover.js` e rode `npm run build`.
