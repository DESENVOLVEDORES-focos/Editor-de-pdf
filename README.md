# Portfólio — Turma do Integral 2

Capa de apresentação do portfólio escolar da **Turma do Integral 2**, professora
**Maria José Amaral Ferreira** — em duas versões:

- **PDF A4** (`assets/portfolio-capa.pdf`) — pronto para imprimir ou entregar.
- **Página inicial do site** (`index.html`) — o mesmo visual da capa, responsivo,
  com animações suaves e o botão "Entrar no portfólio".

## Arquivos

```
index.html                     página inicial (capa do site)
styles.css                     identidade visual, animações e responsividade
app.js                         interações (botão, parallax discreto, aviso)
assets/portfolio-capa.pdf      capa em PDF A4 (595 × 842 pt)
assets/portfolio-capa.png      capa em imagem 4x (preview e redes sociais)
assets/favicon.svg             ícone do site
assets/fonts/                  Fraunces, Plus Jakarta Sans e Caveat (licença OFL)
tools/cover.js                 desenho da capa (fonte única do layout do PDF)
tools/build-cover.js           gera o PNG e o PDF a partir de tools/cover.js
server.js                      servidor estático para desenvolvimento
```

## Como rodar o site

```bash
npm install
npm run dev          # http://localhost:3000
```

## Como regerar o PDF

Depois de editar textos, cores ou posições em `tools/cover.js`:

```bash
npm run build        # regrava assets/portfolio-capa.pdf e portfolio-capa.png
```

O PDF é gerado a partir do mesmo desenho do PNG, então a capa impressa e a capa
do site nunca ficam diferentes.

## O que a página tem

1. Cabeçalho discreto com a marca "Portfólio Escolar" e o selo "Integral 2 · 2026".
2. Título central grande — **PORTFÓLIO** — em serifa editorial (Fraunces), com
   traço terracota desenhado à mão e estrelinha dourada.
3. **TURMA DO INTEGRAL 2** em versalete espaçado, entre traços com bolinhas.
4. Cartão da **professora Maria José Amaral Ferreira**, com selo de iniciais.
5. Frase inspiradora sobre aprendizagem e criatividade.
6. Botão **"Entrar no portfólio"** (destino da próxima página) + download do PDF.

### Identidade visual

| Cor | Uso |
| --- | --- |
| `#FDF8F2` creme | fundo |
| `#1E4B3E` verde-floresta | títulos e textos |
| `#CB7148` terracota | destaques e detalhes |
| `#EFB64B` amarelo-sol | estrelas e brilhos |
| `#BBD2C2` sálvia / `#A6C7D0` azul | manchas suaves de fundo |

Tipografia: **Fraunces** (títulos, serifa com personalidade), **Plus Jakarta Sans**
(textos e botões) e **Caveat** (assinatura à mão no rodapé).

Detalhes decorativos: livro, estrela, lápis, folha, aviãozinho de papel e brilhos —
discretos, sem aparência infantil, com animações leves de flutuação e entrada.

## Responsividade e acessibilidade

- Layout fluido com `clamp()`: funciona em celulares (≥ 320 px), tablets e desktops.
- Ajustes específicos para telas baixas e para impressão (`@media print` → A4).
- Respeita `prefers-reduced-motion` (desliga animações para quem prefere).
- Contraste alto, foco visível e navegação por teclado no botão principal.

## Próximos passos

- Criar `portfolio.html` e trocar o `href` do botão "Entrar no portfólio" (hoje ele
  mostra um aviso simpático de "próxima página em breve").
- Acrescentar as páginas de projetos, fotos da turma e registros de atividades.
