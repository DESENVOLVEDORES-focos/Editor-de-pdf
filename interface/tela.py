"""Visualização contínua de páginas PDF com renderização sob demanda."""
from collections import OrderedDict
from PySide6.QtCore import Qt, QRectF, Signal
from PySide6.QtGui import QColor, QImage, QPainter, QPen, QPixmap
from PySide6.QtWidgets import QWidget

class TelaPDF(QWidget):
    paginaMudou = Signal(int)
    MARGEM = 22
    ESPACO = 18

    def __init__(self, parent=None):
        super().__init__(parent)
        self.pdf = None
        self.zoom = 1.0
        self.ajustar_largura = True
        self.largura_viewport = 800
        self.escala_base = 1.0
        self.tamanhos = []
        self.topos = []
        self._cache = OrderedDict()
        self._cache_max = 6
        self.setMinimumSize(1, 1)
        self.setAutoFillBackground(False)

    @property
    def escala(self):
        return self.escala_base * self.zoom

    def definir_documento(self, pdf, largura_viewport: int):
        self.pdf = pdf
        self.largura_viewport = max(200, largura_viewport)
        self.tamanhos = [pdf.tamanho_pagina(i) for i in range(pdf.paginas)]
        self._cache.clear()
        self.zoom = 1.0
        self.ajustar_largura = True
        self._recalcular()

    def definir_largura_viewport(self, largura: int):
        largura = max(200, largura)
        if largura == self.largura_viewport:
            return
        self.largura_viewport = largura
        if self.ajustar_largura:
            self._recalcular()

    def definir_zoom(self, zoom: float, ajustar: bool = False):
        self.ajustar_largura = ajustar
        self.zoom = 1.0 if ajustar else max(0.25, min(4.0, zoom))
        self._cache.clear()
        self._recalcular()

    def _recalcular(self):
        if not self.tamanhos:
            self.setFixedSize(max(200, self.largura_viewport), 300)
            self.update()
            return
        max_largura = max(w for w, _ in self.tamanhos)
        self.escala_base = max(0.1, (self.largura_viewport - self.MARGEM * 2) / max_largura)
        scale = self.escala
        self.topos = []
        y = self.MARGEM
        for _, height in self.tamanhos:
            self.topos.append(y)
            y += height * scale + self.ESPACO
        height_total = max(300, int(y + self.MARGEM - self.ESPACO))
        width_total = max(self.largura_viewport, int(max_largura * scale + self.MARGEM * 2))
        self.setFixedSize(width_total, height_total)
        self.update()

    def topo_pagina(self, index: int) -> int:
        if not self.topos:
            return 0
        return int(self.topos[max(0, min(index, len(self.topos)-1))])

    def indice_pagina_em(self, y: float) -> int:
        if not self.topos:
            return 0
        current = 0
        for i, top in enumerate(self.topos):
            if top <= y:
                current = i
            else:
                break
        return current

    def _pixmap_pagina(self, index: int, page_rect: QRectF) -> QPixmap:
        # Renderiza em resolução superior à tela para manter texto legível no zoom.
        render_scale = min(3.0, max(0.6, self.escala * 1.45))
        key = (index, round(render_scale, 2))
        if key in self._cache:
            self._cache.move_to_end(key)
            return self._cache[key]
        pix = self.pdf.renderizar_pixmap(index, render_scale)
        image = QImage(pix.samples, pix.width, pix.height, pix.stride, QImage.Format.Format_RGB888).copy()
        result = QPixmap.fromImage(image)
        self._cache[key] = result
        while len(self._cache) > self._cache_max:
            self._cache.popitem(last=False)
        return result

    def paintEvent(self, event):
        painter = QPainter(self)
        painter.fillRect(event.rect(), QColor('#e8edf3'))
        if not self.pdf:
            painter.setPen(QColor('#687386'))
            painter.drawText(self.rect(), Qt.AlignmentFlag.AlignCenter, 'Abra um PDF para visualizar')
            return
        clip_top = event.rect().top()
        clip_bottom = event.rect().bottom()
        scale = self.escala
        for index, ((page_width, page_height), top) in enumerate(zip(self.tamanhos, self.topos)):
            w, h = page_width * scale, page_height * scale
            if top + h < clip_top or top > clip_bottom:
                continue
            x = (self.width() - w) / 2
            page_rect = QRectF(x, top, w, h)
            painter.fillRect(page_rect.translated(2, 3), QColor(0, 0, 0, 35))
            painter.fillRect(page_rect, Qt.GlobalColor.white)
            painter.setPen(QPen(QColor('#cbd2dc'), 1))
            painter.drawRect(page_rect)
            pixmap = self._pixmap_pagina(index, page_rect)
            painter.drawPixmap(page_rect, pixmap, QRectF(pixmap.rect()))
            painter.setPen(QColor('#718096'))
            painter.drawText(QRectF(x, top + h + 2, w, 15), Qt.AlignmentFlag.AlignCenter, f'Página {index + 1}')
        painter.end()
