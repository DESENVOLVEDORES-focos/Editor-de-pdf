from PySide6.QtCore import Qt, Signal, QUrl, QRectF
from PySide6.QtGui import QPixmap, QImage, QPen, QColor, QBrush, QPainter
from PySide6.QtWidgets import QGraphicsView, QGraphicsScene, QGraphicsPixmapItem, QGraphicsRectItem
import pymupdf as fitz

class ElementoItem(QGraphicsRectItem):
    def __init__(self, element, scale):
        r=fitz.Rect(element['rect'])
        super().__init__(QRectF(r.x0*scale,r.y0*scale,r.width*scale,r.height*scale))
        self.element=element; self.scale=scale
        self.setPen(QPen(QColor('#20a4f3' if element['kind']=='image' else '#f59e0b'),2,Qt.PenStyle.DashLine))
        self.setBrush(QBrush(QColor(32,164,243,20)))
        self.setZValue(5); self.setFlag(self.GraphicsItemFlag.ItemIsSelectable,True)
        self.setFlag(self.GraphicsItemFlag.ItemIsMovable,True)
        self.setFlag(self.GraphicsItemFlag.ItemSendsGeometryChanges,True)
        self.setToolTip('Foto: clique para selecionar e arraste para mover' if element['kind']=='image' else 'Texto: selecione e use Editar texto')
    def mousePressEvent(self,event):
        self._press_pos=self.pos()
        super().mousePressEvent(event)
    def mouseReleaseEvent(self,event):
        super().mouseReleaseEvent(event)
        if self.scene() and self.scene().views() and (self.pos()-getattr(self,'_press_pos',self.pos())).manhattanLength()>2:
            self.scene().views()[0].elementMoved.emit(self.element, (self.rect().x()+self.pos().x())/self.scale, (self.rect().y()+self.pos().y())/self.scale)

class TelaPDF(QGraphicsView):
    imageDropped=Signal(str, object)
    elementSelected=Signal(object)
    elementMoved=Signal(object,float,float)
    def __init__(self,parent=None):
        super().__init__(parent); self.setAcceptDrops(True); self.setScene(QGraphicsScene(self))
        self.setBackgroundBrush(QColor('#e7ebf0')); self.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.setDragMode(QGraphicsView.DragMode.NoDrag); self.scale_pdf=1; self._elements=[]
        self.setRenderHints(self.renderHints() | QPainter.RenderHint.Antialiasing | QPainter.RenderHint.SmoothPixmapTransform)
    def show_page(self, pdf, index, zoom=1.0, fit=True):
        self.scene().clear(); self._elements=[]
        page=pdf.doc[index]
        factor=1.4
        pix=page.get_pixmap(matrix=fitz.Matrix(factor,factor),alpha=False)
        qimg=QImage(pix.samples,pix.width,pix.height,pix.stride,QImage.Format.Format_RGB888).copy()
        pm=QPixmap.fromImage(qimg)
        avail=self.viewport().size()
        fit_scale=min((avail.width()-34)/pm.width(),(avail.height()-34)/pm.height(),1.0) if fit else 1.0
        final_scale=fit_scale*zoom
        if final_scale<=0: final_scale=1
        pm=pm.scaled(int(pm.width()*final_scale),int(pm.height()*final_scale),Qt.AspectRatioMode.KeepAspectRatio,Qt.TransformationMode.SmoothTransformation)
        self.scale_pdf=pm.width()/page.rect.width
        bg=self.scene().addPixmap(pm); bg.setZValue(0)
        self.scene().setSceneRect(QRectF(0,0,pm.width(),pm.height()))
        self._elements=pdf.elementos(index)
        if hasattr(self, 'ocr_elements'):
            self._elements['textos'].extend(self.ocr_elements.get(index, []))
        for el in self._elements['textos']+self._elements['imagens']:
            item=ElementoItem(el,self.scale_pdf); self.scene().addItem(item)
        self.resetTransform(); self.centerOn(bg)
    def selected_element(self):
        selected=self.scene().selectedItems()
        return selected[0].element if selected and hasattr(selected[0],'element') else None
    def mousePressEvent(self,event):
        super().mousePressEvent(event); self.elementSelected.emit(self.selected_element())
    def dragEnterEvent(self,event):
        if event.mimeData().hasUrls() and any(u.isLocalFile() for u in event.mimeData().urls()): event.acceptProposedAction()
        else: event.ignore()
    def dragMoveEvent(self,event): event.acceptProposedAction()
    def dropEvent(self,event):
        if not event.mimeData().hasUrls(): return
        urls=[u for u in event.mimeData().urls() if u.isLocalFile()]
        if not urls: return
        pos=self.mapToScene(event.position().toPoint()); x,y=pos.x()/self.scale_pdf,pos.y()/self.scale_pdf
        # Prefer image under pointer; if no image, create a new photo frame.
        target=None
        for el in self._elements['imagens']:
            r=fitz.Rect(el['rect'])
            if r.contains(fitz.Point(x,y)): target=el; break
        if target is None:
            for el in self._elements['textos']:
                if fitz.Rect(el['rect']).contains(fitz.Point(x,y)):
                    target=el; break
        self.imageDropped.emit(urls[0].toLocalFile(), {'target':target,'x':x,'y':y})
        event.acceptProposedAction()
