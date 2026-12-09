# Portfólio — Turma 2 do Integral

Estrutura:

```
index.html                  visualizador que abre o PDF (nada de site ao redor)
assets/portfolio-capa.pdf   a capa do portfólio (entrega principal)
```

**O documento é [`assets/portfolio-capa.pdf`](assets/portfolio-capa.pdf)** — uma
página, estática. O `index.html` existe apenas para exibi-lo.

Capa de apresentação do portfólio escolar da Turma 2 do Integral, professora
**Maria José Amaral Ferreira**. Um PDF A4, pronto para visualizar, imprimir
ou compartilhar.

## Sobre o arquivo

| Item | Detalhe |
| --- | --- |
| Formato | PDF 1.7, 22 páginas, A4 (595 × 842 pt) |
| Conteúdo | 100% estático — sem links, botões, formulários, vídeos ou JavaScript |
| Visual | fundo temático em degradê por página, moldura fina, marca-d'água translúcida, véu de leitura sob os textos e recortes reais (letras, estrelas, flores, frutas, carinhas, elementos esportivos, X e O, cultura afro) nos cantos e margens |
| Tipos | Texto vetorial com fontes embutidas (selecionável e nítido em qualquer zoom) |
| Tamanho | ~64 MB (inclui as fotografias e os recortes decorativos) |
| Impressão | A4 sem margens extras; as cores claras funcionam bem em papel comum |

Conferência do PDF: 22 páginas, 0 anotações/links, 6 fontes embutidas, nenhum
`/JavaScript`, `/AcroForm` ou `/OpenAction`. Fotografias embutidas no tamanho
original (900 × 1600, 1125 × 1385, 1200 × 1600, 1440 × 1440, 1590 × 1125,
1600 × 1200 e 1600 × 900), sem recorte nem recompressão.

## Páginas

1. **Capa** — PORTFÓLIO · TURMA 2 DO INTEGRAL · professora Maria José Amaral Ferreira,
   com a foto dela no selo circular do cartão.
2. **Identificação** — ficha institucional do projeto: Período Integral, professora
   Maria José, Turma 2 do Integral, 2º e 3º ano, Escola Marisa Aparecida Pendeza,
   projeto Ordin. e ano 2026. Sem texto de apresentação.
3. **Apresentação** — o texto de abertura do portfólio, com destaque para a frase
   final “Sejam bem-vindos à nossa história!”.
4. **Árvore da Amizade · Primeiro dia de aula** — abertura da atividade com o texto
   original completo e as primeiras fotografias (o painel em destaque).
5. **Laços que a turma construiu** — continuidade fotográfica (grade de 4) e
   encerramento delicado da atividade.
6. **Cuidando de Mim · Saúde e cuidados com o corpo** — abertura do projeto, texto
   completo da atividade, os três pilares (higiene, alimentação e bem-estar) em
   cartões com ícones desenhados à mão e a montagem de registros em destaque.
7. **Cuidar do que sentimos · Cuidado com as emoções** — o texto completo sobre
   reconhecer, compreender e expressar os sentimentos, os três gestos do cuidado
   emocional e, por último, a fotografia da turma encerrando o projeto.
8. **Semana do Brincar · Jogo da Velha** — abertura da seção com o texto
   completo da brincadeira, composição com as três fotografias das duplas.
9. **Semana do Brincar · Bingo do Alfabeto** — seção própria para a segunda
   brincadeira (reconhecimento das letras), texto integral, a foto panorâmica da
   turma e as duas fotos em pé.
10. **Folclore · lendas e cultura popular** — abertura da seção com o Boitatá.
11. **Folclore · continuação** — “Nossa atividade na prática!”, só fotografias.
12. **Confecção do Pião Folclórico** — encerramento da sequência de folclore.
13. **7 de Setembro · Cobra-Ilhoa** — desfile cívico e preservação da fauna.
14. **Primavera e Sustentabilidade** — flores, borboletas e polinização.
15. **Cidadania no Dia a Dia** — trânsito, regras e sustentabilidade.
16. **Cidadania no Dia a Dia — registros** — continuação só com fotografias.
17. **Dia das Crianças** — jogos, brincadeiras e interclasse.
18. **Dia das Crianças — registros** — continuação só com fotografias.
19. **Cultura Afro-Brasileira** — sabores, tradições e identidade.
20. **Cultura Afro-Brasileira — registros** — continuação só com fotografias.
21. **Proclamação da República** — bandeiras em mosaico e barquinhos de origami.
22. **Considerações finais** — encerramento afetivo, com a assinatura da professora.

As fotos ficam em `assets/fotos/` (originais, nomes descritivos) e nunca são
alteradas: entram inteiras, na proporção original, com moldura de papel e sombra
suave, nas páginas 4 a 22.

**As fotografias não levam legenda.** Elas falam por si: o texto de cada atividade
é somente o título, o subtítulo, a frase de abertura, o parágrafo geral e a frase
de encerramento. Nada de descrição individual, numeração ou identificação por foto
(regra aplicada em `drawPhotoBlock`, em `tools/atividade.js`).

## O que a capa traz

1. Cabeçalho discreto: “Portfólio Escolar” e o selo “Turma 2 do Integral · 2026”.
2. **PORTFÓLIO** em serifa editorial grande, com traço terracota feito à mão.
3. **TURMA 2 DO INTEGRAL** em versalete espaçado.
4. Cartão da **professora Maria José Amaral Ferreira**, com a foto da professora no selo circular.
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
próprio projeto, sem CDN). Nada é desenhado sobre o documento e não há conteúdo
de site ao redor — só a barra de ferramentas.

**Navegação**

- Botões ‹ › para página anterior/próxima e navegação flutuante em telas pequenas.
- Indicador "página / total" e campo para digitar a página desejada (Enter confirma).
- Rolagem suave entre páginas; o contador acompanha a rolagem.
- Zoom: automático, largura completa, página inteira, 25%–300%, botões − / +.
- Tela cheia, download e impressão (o `@media print` imprime só o documento).
- Atalhos: `←` `→` `PgUp` `PgDn` `Home` `End` navegam; `+` `-` zoom; `0` página
  inteira; `w` largura completa; `f` tela cheia; duplo clique alterna página
  inteira ↔ 100%; Ctrl/⌘ + roda do mouse dá zoom.

**Atualização automática**

O visualizador consulta `api/pdf-info` (mtime + tamanho + ETag) a cada 2 s. Quando
o PDF é regravado:

1. detecta a nova versão pelo ETag/mtime;
2. espera o arquivo parar de mudar (`SETTLE_MS`) antes de baixar — não lê um
   arquivo no meio da gravação;
3. baixa a versão nova com `?v=<timestamp>` e `cache: no-store` (nunca do cache);
4. valida que o PDF abre (PDF.js) antes de trocar a tela;
5. renderiza mantendo **a página, o nível de zoom e a posição de rolagem**;
6. se a página atual não existir mais, vai para a última página disponível;
7. evita recarregamentos duplicados (intervalo mínimo + backoff com tentativas
   exponenciais) e mostra um chip discreto: "atualizando…", "Atualizado" ou
   "tentando de novo".

O servidor responde o PDF com `ETag` + `304 Not Modified` e `Cache-Control:
no-cache`, então nunca serve uma versão antiga.

Teste automatizado do visualizador (24 verificações, inclui a atualização):

```bash
npm run dev          # em outro terminal
npm install --no-save jsdom
npm run test:viewer
```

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
tools/cuidando.js      páginas 4 e 5 — Projeto Cuidando de Mim
tools/brincar.js       páginas 6 e 7 — Semana do Brincar (jogo da velha e bingo do alfabeto)
tools/folclore.js      páginas 8 e 9 — Folclore (Boitatá)
tools/piao.js          página 10 — Confecção do Pião Folclórico
tools/setembro.js      página 11 — 7 de Setembro (Cobra-Ilhoa)
tools/primavera.js     página 12 — Primavera e Sustentabilidade
tools/cidadania.js     páginas 13–14 — Cidadania no Dia a Dia (trânsito)
tools/criancas.js      páginas 15–16 — Dia das Crianças (interclasse)
tools/afro.js          páginas 17–18 — Cultura Afro-Brasileira
tools/republica.js     página 19 — Proclamação da República
tools/final.js         página 22 — Considerações finais (encerramento)
tools/abertura.js      páginas 2–3 — Identificação e Apresentação
tools/temas.js         paleta, véu e recortes de cada página
tools/decor.js         carrega e distribui os recortes; desenha os fundos
tools/segmentar-decor.js  gera assets/decor/ a partir das folhas de referência
index.html             visualizador do PDF (barra de zoom, páginas, tela cheia)
styles.css             apenas a moldura do visualizador (nada sobre o documento)
viewer.js              carrega, navega e atualiza o PDF automaticamente
tools/test/            teste de ponta a ponta do visualizador (jsdom)
vendor/pdfjs/          PDF.js local (sem CDN)

server.js              servidor estático só para abrir o index.html
vendor/                gerador de PDF já incluído no projeto
```

Para trocar textos, cores ou o ano letivo, edite a constante `CONTENT` e as cores
em `tools/cover.js` e rode `npm run build`.

## Decoração temática

As páginas deixaram de usar o fundo claro liso: cada uma recebe um degradê
próprio, escolhido pelo assunto (verde para natureza e amizade, azul para o
corpo, rosa para emoções e primavera, âmbar para folclore e cultura
afro-brasileira, verde-amarelo para a República). Sobre a faixa do título e do
texto há um véu branco suave, que garante a leitura em qualquer fundo.

Os elementos decorativos **não são as imagens de referência inteiras**: elas
são cartelas de recortes. O script `tools/segmentar-decor.js` separa cada
objeto (letras, estrelas, flores, frutas, carinhas, bolas, luvas, apitos, X e O,
tambores, mapas) por componentes conexos, recorta com transparência e grava em
`assets/decor/` — 264 recortes em nove grupos (inclui placas de trânsito e os novos elementos afro-brasileiros). As páginas recebem os recortes
nas margens, com tamanho, rotação e opacidade controlados para não competir
com as fotografias nem com o texto.
