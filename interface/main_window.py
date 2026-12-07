"""Janela simples de visualização de PDFs em rolagem contínua."""
from pathlib import Path
from PySide6.QtCore import Qt
from PySide6.QtGui import QAction, QKeySequence
from PySide6.QtWidgets import (QFileDialog, QLabel, QMainWindow, QMessageBox, QScrollArea,
                               QStatusBar, QToolBar)
from pdf.documento import DocumentoPDF
from .tela import TelaPDF

class JanelaPrincipal(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle('Visualizador de PDF')
        self.resize(1100, 820)
        self.pdf = None
        self.current_path = None
        self.pagina_atual = 0
        self._montar_interface()

    def _montar_interface(self):
        bar = QToolBar('Visualizador')
        bar.setMovable(False)
        self.addToolBar(bar)

        self.abrir_action = QAction('Abrir PDF', self)
        self.abrir_action.setShortcut(QKeySequence.StandardKey.Open)
        self.abrir_action.triggered.connect(self.abrir_pdf)
        bar.addAction(self.abrir_action)
        bar.addSeparator()

        self.anterior_action = QAction('← Página anterior', self)
        self.anterior_action.triggered.connect(lambda: self.ir_para_pagina(self.pagina_atual - 1))
        bar.addAction(self.anterior_action)
        self.pagina_label = QLabel('Página — / —')
        self.pagina_label.setMinimumWidth(100)
        self.pagina_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        bar.addWidget(self.pagina_label)
        self.proxima_action = QAction('Próxima página →', self)
        self.proxima_action.triggered.connect(lambda: self.ir_para_pagina(self.pagina_atual + 1))
        bar.addAction(self.proxima_action)
        bar.addSeparator()

        self.zoom_menos_action = QAction('−', self)
        self.zoom_menos_action.setToolTip('Reduzir zoom')
        self.zoom_menos_action.setShortcut(QKeySequence.StandardKey.ZoomOut)
        self.zoom_menos_action.triggered.connect(lambda: self.mudar_zoom(1 / 1.2))
        bar.addAction(self.zoom_menos_action)
        self.zoom_label = QLabel('Ajustar largura')
        self.zoom_label.setMinimumWidth(95)
        self.zoom_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        bar.addWidget(self.zoom_label)
        self.zoom_mais_action = QAction('+', self)
        self.zoom_mais_action.setToolTip('Ampliar zoom')
        self.zoom_mais_action.setShortcut(QKeySequence.StandardKey.ZoomIn)
        self.zoom_mais_action.triggered.connect(lambda: self.mudar_zoom(1.2))
        bar.addAction(self.zoom_mais_action)
        self.ajustar_action = QAction('Ajustar largura', self)
        self.ajustar_action.triggered.connect(self.ajustar_largura)
        bar.addAction(self.ajustar_action)

        self.area = QScrollArea()
        self.area.setWidgetResizable(False)
        self.area.setVerticalScrollBarPolicy(Qt.ScrollBarPolicy.ScrollBarAlwaysOn)
        self.area.setAlignment(Qt.AlignmentFlag.AlignHCenter | Qt.AlignmentFlag.AlignTop)
        self.tela = TelaPDF()
        self.area.setWidget(self.tela)
        self.setCentralWidget(self.area)
        self.area.verticalScrollBar().valueChanged.connect(self.atualizar_pagina_atual)
        self.setStatusBar(QStatusBar())
        self.statusBar().showMessage('Abra um PDF. Role a página para navegar; use + e − para ajustar o zoom.')
        self._atualizar_controles()

    def abrir_pdf(self):
        path, _ = QFileDialog.getOpenFileName(self, 'Abrir arquivo PDF', '', 'Documentos PDF (*.pdf)')
        if not path:
            return
        try:
            novo = DocumentoPDF.abrir(path)
            if self.pdf:
                self.pdf.fechar()
            self.pdf = novo
            self.current_path = path
            self.pagina_atual = 0
            self.tela.definir_documento(self.pdf, self.area.viewport().width())
            self.area.verticalScrollBar().setValue(0)
            self.setWindowTitle(f'{Path(path).name} — Visualizador de PDF')
            self.statusBar().showMessage(f'{self.pdf.paginas} página(s) • Somente visualização; o arquivo não será alterado.')
            self._atualizar_controles()
        except Exception as e:
            QMessageBox.critical(self, 'Não foi possível abrir o PDF', str(e))

    def atualizar_pagina_atual(self, _value=None):
        if not self.pdf or not self.tela.topos:
            return
        center = self.area.verticalScrollBar().value() + self.area.viewport().height() / 2
        index = self.tela.indice_pagina_em(center)
        self.pagina_atual = max(0, min(index, self.pdf.paginas - 1))
        self._atualizar_controles()

    def ir_para_pagina(self, index: int):
        if not self.pdf:
            return
        self.pagina_atual = max(0, min(index, self.pdf.paginas - 1))
        self.area.verticalScrollBar().setValue(self.tela.topo_pagina(self.pagina_atual))
        self._atualizar_controles()

    def mudar_zoom(self, factor: float):
        if not self.pdf:
            return
        page = self.pagina_atual
        self.tela.definir_zoom(self.tela.zoom * factor, ajustar=False)
        self.ir_para_pagina(page)

    def ajustar_largura(self):
        if not self.pdf:
            return
        page = self.pagina_atual
        self.tela.definir_zoom(1.0, ajustar=True)
        self.ir_para_pagina(page)

    def _atualizar_controles(self):
        loaded = self.pdf is not None
        total = self.pdf.paginas if loaded else 0
        self.pagina_label.setText(f'Página {self.pagina_atual + 1 if loaded else 0} / {total}')
        if loaded:
            self.zoom_label.setText(f'{round(self.tela.escala * 100)}%')
        else:
            self.zoom_label.setText('Ajustar largura')
        self.anterior_action.setEnabled(loaded and self.pagina_atual > 0)
        self.proxima_action.setEnabled(loaded and self.pagina_atual < total - 1)
        self.zoom_menos_action.setEnabled(loaded)
        self.zoom_mais_action.setEnabled(loaded)
        self.ajustar_action.setEnabled(loaded)

    def resizeEvent(self, event):
        super().resizeEvent(event)
        if self.pdf and self.tela.ajustar_largura:
            page = self.pagina_atual
            self.tela.definir_largura_viewport(self.area.viewport().width())
            self.ir_para_pagina(page)
            self._atualizar_controles()

    def closeEvent(self, event):
        if self.pdf:
            self.pdf.fechar()
        super().closeEvent(event)
