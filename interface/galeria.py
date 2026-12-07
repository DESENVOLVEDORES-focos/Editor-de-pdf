from PySide6.QtCore import Qt, QMimeData, QUrl
from PySide6.QtGui import QPixmap, QIcon, QDrag
from PySide6.QtWidgets import QListWidget, QListWidgetItem, QFileDialog
from pathlib import Path

class GaleriaFotos(QListWidget):
    def __init__(self,parent=None):
        super().__init__(parent); self.setViewMode(self.ViewMode.IconMode); self.setIconSize(QPixmap(90,70).size())
        self.setResizeMode(self.ResizeMode.Adjust); self.setMovement(self.Movement.Static); self.setSpacing(8)
        self.setDragEnabled(True); self.setAcceptDrops(False); self.setMinimumWidth(210); self.setMaximumWidth(270)
        self.setToolTip('Importe fotos e arraste uma miniatura para a página')
    def importar(self, paths=None):
        if paths is None:
            paths,_=QFileDialog.getOpenFileNames(self,'Importar fotografias','','Imagens (*.png *.jpg *.jpeg *.bmp *.webp *.tif)')
        for path in paths or []:
            p=Path(path)
            if not p.is_file(): continue
            pm=QPixmap(str(p))
            if pm.isNull(): continue
            item=QListWidgetItem(QIcon(pm.scaled(96,72,Qt.AspectRatioMode.KeepAspectRatio,Qt.TransformationMode.SmoothTransformation)),p.name)
            item.setData(Qt.ItemDataRole.UserRole,str(p)); item.setToolTip(str(p)); self.addItem(item)
    def startDrag(self, supportedActions):
        item=self.currentItem()
        if not item:return
        mime=QMimeData(); mime.setUrls([QUrl.fromLocalFile(item.data(Qt.ItemDataRole.UserRole))])
        drag=QDrag(self); drag.setMimeData(mime); drag.setPixmap(item.icon().pixmap(90,70)); drag.exec(Qt.DropAction.CopyAction)
