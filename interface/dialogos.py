from PySide6.QtWidgets import QDialog,QVBoxLayout,QFormLayout,QLineEdit,QDoubleSpinBox,QComboBox,QDialogButtonBox,QColorDialog
from PySide6.QtGui import QColor

class DialogoTexto(QDialog):
    def __init__(self, target=None,parent=None):
        super().__init__(parent); self.setWindowTitle('Editar texto' if target else 'Adicionar texto')
        self.target=target; self.color=QColor('#000000')
        layout=QVBoxLayout(self); form=QFormLayout(); layout.addLayout(form)
        self.texto=QLineEdit(target['text'] if target else ''); self.size=QDoubleSpinBox(); self.size.setRange(4,96); self.size.setValue(target['size'] if target else 18)
        self.align=QComboBox(); self.align.addItems(['Esquerda','Centro','Direita'])
        self.color_btn=QColorDialog(self); self.color_btn.setOption(QColorDialog.ColorDialogOption.ShowAlphaChannel,False)
        if target:
            c=target['color']; self.color=QColor((c>>16)&255,(c>>8)&255,c&255)
        self.color_btn.setCurrentColor(self.color)
        form.addRow('Conteúdo',self.texto); form.addRow('Tamanho da fonte',self.size); form.addRow('Alinhamento',self.align); form.addRow('Cor',self.color_btn)
        buttons=QDialogButtonBox(QDialogButtonBox.StandardButton.Ok|QDialogButtonBox.StandardButton.Cancel); buttons.accepted.connect(self.accept); buttons.rejected.connect(self.reject); layout.addWidget(buttons)
    def values(self):
        c=self.color_btn.currentColor(); return self.texto.text(),self.size.value(),(c.redF(),c.greenF(),c.blueF()),self.align.currentIndex()
