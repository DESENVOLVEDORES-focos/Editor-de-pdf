# Editor de Portfólios Escolares em PDF

Aplicativo desktop em Python para abrir PDFs existentes, revisar/editar textos, substituir fotografias e exportar uma cópia sem sobrescrever o arquivo original. Interface em português, com páginas à esquerda, página editável no centro e galeria de fotos à direita.

## Iniciar no Windows

1. Instale Python 3.10 ou superior (marque **Add Python to PATH** durante a instalação).
2. Dê dois cliques em **INICIAR.bat**.
3. Na primeira execução, o iniciador cria `.venv` e instala as dependências; é necessária conexão com a internet. Depois abre o aplicativo.

Se uma etapa falhar, a janela apresenta a mensagem em português e permanece aberta. Não apague a pasta `.venv` enquanto o aplicativo estiver em execução.

## Recursos

- Abre PDFs de várias páginas e mantém orientação/dimensões; navegação por miniaturas, zoom e ajuste à tela.
- Lista trechos de texto detectados no PDF. Selecione o contorno de um trecho para editar conteúdo, tamanho e cor, reposicionar ou redimensionar sua área; adicione texto ou remova um trecho.
- Importe várias fotos na galeria e arraste uma foto sobre outra foto do PDF: o quadro detectado é mantido. Arrastar para uma área vazia insere uma foto. Escolha enquadramento **Preencher quadro** (corte central sem deformação) ou **Imagem inteira**. Fotos detectadas e trechos podem ser arrastados para reposicionamento; fotos selecionadas também podem ser giradas em 90° e redimensionadas mantendo proporção.
- Desfazer/refazer (até 20 estados), exportação PDF em outro arquivo e projeto retomável `.portfolio` (ZIP com PDF atual e metadados).
- O OCR é opcional: o botão **OCR da página** requer `pytesseract`, o executável Tesseract OCR e o pacote de idioma português (`por`). Instalar apenas `pytesseract` não instala o motor OCR. A qualidade da leitura varia e os resultados devem ser revisados.

## Limitações importantes

PDF não é um formato de edição de texto como um processador de texto. Em alguns PDFs, letras, imagens e decoração já estão achatadas numa única imagem. Nesses casos o editor não consegue recuperar o texto/foto original como objetos independentes; o OCR ajuda a localizar texto, mas a substituição poderá cobrir o fundo naquela área. Fontes incorporadas, alinhamentos complexos, transparências, fotografias repetidas e camadas vetoriais podem limitar a fidelidade. O programa preserva o original e informa erros em vez de gravar sobre ele. Recomenda-se revisar o PDF exportado.

A substituição de fotografia remove a imagem na área identificada e insere a nova dentro do mesmo retângulo. Elementos sobrepostos ou fundos desenhados por cima da fotografia podem não ser preservados perfeitamente. Fotografias repetidas usando o mesmo recurso no PDF são tratadas pela área selecionada sempre que o PDF permitir.

## Executar a partir do código

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

## Testes automatizados

```bash
pip install pytest
pytest -q
```

Os testes cobrem PDFs com várias páginas, edição e exportação de texto, substituição e inserção de fotografia, histórico e retomada de projeto. O arquivo-fonte dos testes é sintético; não são necessários portfólios reais.

## Estrutura

- `interface/`: janela, canvas de edição, galeria e diálogos PySide6.
- `pdf/`: abertura, renderização e alterações com PyMuPDF.
- `imagens/`: reservado para processamento adicional; preparação e enquadramento estão em `pdf/documento.py`.
- `textos/`: OCR opcional.
- `ferramentas/`: histórico undo/redo.
- `projetos/`: salvamento/abertura de `.portfolio`.
- `testes/`: testes automatizados.
