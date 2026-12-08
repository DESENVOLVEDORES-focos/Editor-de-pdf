# Portfólio — Turma do Integral 2

**Entrega: um único arquivo — [`assets/portfolio-capa.pdf`](assets/portfolio-capa.pdf).**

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

## Visualizar (preview)

```bash
npm run dev      # http://localhost:3000
```

O servidor é apenas de visualização: a raiz `/` responde com o próprio
`Content-Type: application/pdf`, então o navegador abre o documento no
visualizador tradicional de PDF. Nenhum HTML, botão ou script é servido.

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
server.js              servidor estático só para visualizar o PDF (preview)
vendor/                gerador de PDF já incluído no projeto
```

Para trocar textos, cores ou o ano letivo, edite a constante `CONTENT` e as cores
em `tools/cover.js` e rode `npm run build`.
