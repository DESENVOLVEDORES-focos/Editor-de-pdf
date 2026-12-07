# Visualizador de PDFs

Aplicativo desktop simples em português para abrir e visualizar documentos PDF. A página é apresentada em fluxo contínuo: role a roda do mouse ou use a barra de rolagem para percorrer o documento. O visualizador não edita nem grava alterações no PDF.

## Windows

1. Instale Python 3.10 ou superior e marque **Add Python to PATH** durante a instalação.
2. Extraia o ZIP para uma pasta.
3. Dê dois cliques em **INICIAR.bat**. Na primeira execução, o iniciador cria `.venv` e instala as dependências; é necessária conexão com a internet.

## Controles

- **Abrir PDF** ou `Ctrl+O` para selecionar um arquivo.
- Role verticalmente para percorrer as páginas; a página atual aparece na barra superior.
- Use **Página anterior** e **Próxima página** para navegar.
- Use **+**, **−** ou os atalhos de zoom para ampliar/reduzir.
- **Ajustar largura** retorna ao enquadramento automático da página na área disponível.
- O documento original é aberto somente para leitura e nunca é sobrescrito.

As páginas são renderizadas sob demanda para reduzir o uso de memória em documentos longos. O visualizador preserva a proporção e a orientação de cada página e oferece rolagem horizontal quando o zoom excede a largura da janela.

## Executar pelo terminal

```bat
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

## Testes

```bat
pip install pytest
pytest -q
```

Os testes cobrem abertura de PDF com várias páginas e dimensões/orientações variadas, renderização de cada página e preservação do arquivo original.

## Estrutura

- `interface/`: janela e tela de rolagem/renderização sob demanda.
- `pdf/`: abertura somente leitura e renderização via PyMuPDF.
- `testes/`: testes automatizados.
- `INICIAR.bat`: configuração automática do ambiente virtual e inicialização no Windows.
