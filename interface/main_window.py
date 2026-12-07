from pathlib import Path
import sys
import pymupdf as fitz
from PySide6.QtCore import Qt
from PySide6.QtGui import QAction
from PySide6.QtWidgets import (QMainWindow,QWidget,QHBoxLayout,QVBoxLayout,QToolBar,QLabel,QListWidget,
    QListWidgetItem,QDockWidget,QFileDialog,QMessageBox,QInputDialog,QComboBox,QStatusBar)
from pdf.documento import DocumentoPDF
from ferramentas.historico import Historico
from projetos.formato import salvar_projeto, abrir_projeto
from .tela import TelaPDF
from .galeria import GaleriaFotos
from .dialogos import DialogoTexto

class JanelaPrincipal(QMainWindow):
    def __init__(self):
        super().__init__(); self.setWindowTitle('Portfólios • Editor de PDF'); self.resize(1360,850)
        self.pdf=None; self.current_path=None; self.page_index=0; self.zoom=1.0; self.fit=True; self.history=None; self.ocr_elements={}
        self.canvas=TelaPDF(); self.canvas.ocr_elements=self.ocr_elements; self.setCentralWidget(self.canvas)
        self.gallery=GaleriaFotos(); dock=QDockWidget('Fotografias',self); dock.setWidget(self._gallery_widget()); dock.setMinimumWidth(235); self.addDockWidget(Qt.DockWidgetArea.RightDockWidgetArea,dock)
        self.pages=QListWidget(); self.pages.setMaximumWidth(156); self.pages.currentRowChanged.connect(self.change_page)
        pdock=QDockWidget('Páginas',self); pdock.setWidget(self.pages); self.addDockWidget(Qt.DockWidgetArea.LeftDockWidgetArea,pdock)
        self.canvas.imageDropped.connect(self.drop_image); self.canvas.elementMoved.connect(self.move_element)
        self._toolbar(); self.setStatusBar(QStatusBar()); self.statusBar().showMessage('Abra um PDF para começar. O arquivo original nunca é alterado.')
        self._update_actions()
    def _gallery_widget(self):
        w=QWidget(); l=QVBoxLayout(w); l.setContentsMargins(7,7,7,7)
        from PySide6.QtWidgets import QPushButton
        b=QPushButton('＋ Importar fotografias'); b.clicked.connect(self.gallery.importar); l.addWidget(b)
        l.addWidget(QLabel('Arraste uma miniatura até uma foto existente para substituí-la, ou para uma área vazia para inserir.'))
        l.addWidget(self.gallery); self.fit_combo=QComboBox(); self.fit_combo.addItems(['Preencher quadro','Imagem inteira']); l.addWidget(QLabel('Enquadramento')); l.addWidget(self.fit_combo)
        return w
    def _toolbar(self):
        bar=QToolBar('Ações'); bar.setMovable(False); self.addToolBar(bar)
        def action(label,slot,shortcut=None):
            a=QAction(label,self); a.triggered.connect(slot)
            if shortcut:a.setShortcut(shortcut)
            bar.addAction(a); return a
        action('Abrir PDF',self.open_pdf,'Ctrl+O'); action('Abrir projeto',self.open_project)
        self.save_action=action('Salvar cópia PDF',self.save_pdf,'Ctrl+S'); action('Salvar projeto',self.save_project)
        bar.addSeparator(); self.undo_action=action('↶ Desfazer',self.undo,'Ctrl+Z'); self.redo_action=action('↷ Refazer',self.redo,'Ctrl+Y')
        bar.addSeparator(); action('Editar texto',self.edit_text); action('＋ Adicionar texto',self.add_text); action('Redimensionar área do texto',self.resize_text); action('Girar foto 90°',self.rotate_photo); action('Redimensionar foto',self.resize_photo); action('OCR da página',self.run_ocr); action('Excluir selecionado',self.delete_selected)
        bar.addSeparator(); action('−',self.zoom_out); action('Ajustar à tela',self.zoom_fit); action('+',self.zoom_in)
    def _update_actions(self):
        self.undo_action.setEnabled(bool(self.history and self.history.can_undo)); self.redo_action.setEnabled(bool(self.history and self.history.can_redo)); self.save_action.setEnabled(self.pdf is not None)
    def open_pdf(self):
        path,_=QFileDialog.getOpenFileName(self,'Abrir portfólio PDF','','Documentos PDF (*.pdf)')
        if not path:return
        try:self._load(DocumentoPDF.abrir(path),path)
        except Exception as e: QMessageBox.critical(self,'Não foi possível abrir o PDF',str(e))
    def open_project(self):
        path,_=QFileDialog.getOpenFileName(self,'Abrir projeto','','Projeto de portfólio (*.portfolio)')
        if not path:return
        try:
            data,meta=abrir_projeto(path); self._load(DocumentoPDF.de_bytes(data,meta.get('source_name')),path)
        except Exception as e: QMessageBox.critical(self,'Projeto inválido',str(e))
    def _load(self,pdf,path):
        self.pdf=pdf; self.current_path=path; self.page_index=0; self.zoom=1; self.fit=True; self.ocr_elements.clear()
        self.history=Historico(pdf.bytes()); self.pages.blockSignals(True); self.pages.clear()
        for i in range(pdf.paginas):
            pix=pdf.doc[i].get_pixmap(matrix=fitz.Matrix(.22,.22),alpha=False)
            from PySide6.QtGui import QImage,QPixmap,QIcon
            q=QImage(pix.samples,pix.width,pix.height,pix.stride,QImage.Format.Format_RGB888).copy()
            item=QListWidgetItem(QIcon(QPixmap.fromImage(q)),f'Página {i+1}'); item.setSizeHint(item.sizeHint().__class__(130,110)); self.pages.addItem(item)
        self.pages.blockSignals(False); self.pages.setCurrentRow(0); self.render()
        self.statusBar().showMessage(f'{pdf.paginas} página(s) • {Path(str(path)).name} • alterações ainda não salvas')
        self._update_actions()
    def render(self):
        if not self.pdf:return
        self.canvas.show_page(self.pdf,self.page_index,self.zoom,self.fit)
        info=self.pdf.pagina_info(self.page_index)
        self.statusBar().showMessage(f'Página {self.page_index+1} de {self.pdf.paginas}  •  {info["largura"]:.0f} × {info["altura"]:.0f} pt  •  Zoom {int(self.zoom*100)}%')
    def change_page(self,row):
        if row<0 or not self.pdf:return
        self.page_index=row; self.render()
    def _changed(self):
        self.history.push(self.pdf.bytes()); self.ocr_elements.pop(self.page_index, None); self.render(); self._update_actions()
    def _perform(self, operation, title='Operação não aplicada'):
        before=self.pdf.bytes()
        try:
            operation(); self._changed(); return True
        except Exception as e:
            self.pdf=DocumentoPDF.de_bytes(before,self.pdf.source_path); self.render()
            QMessageBox.warning(self,title,f'Não foi possível concluir a operação. O documento foi restaurado ao estado anterior.\n\n{e}'); return False
    def resize_text(self):
        if not self.pdf:return
        el=self.canvas.selected_element()
        if not el or el['kind']!='text':
            QMessageBox.information(self,'Redimensionar área','Selecione um trecho de texto na página primeiro.'); return
        r=fitz.Rect(el['rect']); factor=28.3464567
        width,ok=QInputDialog.getDouble(self,'Redimensionar área do texto','Largura da caixa em centímetros:',r.width/factor,0.2,100,1)
        if not ok:return
        height,ok=QInputDialog.getDouble(self,'Redimensionar área do texto','Altura da caixa em centímetros:',r.height/factor,0.2,100,1)
        if ok:self._perform(lambda:self.pdf.redimensionar_texto(self.page_index,el,width*factor,height*factor),'Área de texto não redimensionada')
    def rotate_photo(self):
        if not self.pdf:return
        el=self.canvas.selected_element()
        if not el or el['kind']!='image':
            QMessageBox.information(self,'Girar fotografia','Selecione uma fotografia na página primeiro.'); return
        self._perform(lambda:self.pdf.girar_imagem(self.page_index,el),'Foto não girada')
    def resize_photo(self):
        if not self.pdf:return
        el=self.canvas.selected_element()
        if not el or el['kind']!='image':
            QMessageBox.information(self,'Redimensionar fotografia','Selecione uma fotografia na página primeiro.'); return
        r=fitz.Rect(el['rect']); initial=r.width/28.3464567
        width,ok=QInputDialog.getDouble(self,'Redimensionar fotografia','Nova largura em centímetros (a altura mantém a proporção):',initial,1,100,1)
        if ok:
            w=width*28.3464567; h=w*r.height/r.width
            self._perform(lambda:self.pdf.redimensionar_imagem(self.page_index,el,w,h),'Foto não redimensionada')
    def run_ocr(self):
        if not self.pdf:return
        if self.pdf.doc[self.page_index].get_text().strip():
            QMessageBox.information(self,'OCR','Esta página já contém texto selecionável. Use a ferramenta Editar texto nos trechos detectados.'); return
        try:
            from textos.ocr import reconhecer_palavras
            info=self.pdf.pagina_info(self.page_index)
            found=reconhecer_palavras(self.pdf.renderizar(self.page_index,2.0),info['largura'],info['altura'])
            self.ocr_elements[self.page_index]=found; self.render()
            QMessageBox.information(self,'OCR concluído',f'{len(found)} trecho(s) reconhecido(s). Selecione um trecho para revisar ou editar. O OCR é uma estimativa e pode conter erros.')
        except Exception as e:QMessageBox.information(self,'OCR não disponível',str(e))
    def edit_text(self):
        if not self.pdf:return
        el=self.canvas.selected_element()
        if not el or el['kind']!='text':
            QMessageBox.information(self,'Editar texto','Selecione uma palavra ou trecho de texto na página primeiro. Se o PDF for digitalizado, o texto pode ser uma imagem e não editável.'); return
        if el.get('ocr') and QMessageBox.question(self,'Texto reconhecido por OCR','Este texto está numa imagem. A edição cobrirá a área antiga com branco e pode alterar o fundo. Deseja continuar?')!=QMessageBox.StandardButton.Yes:return
        d=DialogoTexto(el,self)
        if d.exec():
            text,size,color,align=d.values()
            self._perform(lambda:self.pdf.editar_texto(self.page_index,el,text,size,color,align),'Edição não aplicada')
    def add_text(self):
        if not self.pdf:return
        d=DialogoTexto(None,self)
        if d.exec():
            text,size,color,_=d.values()
            if not text:return
            p=self.pdf.doc[self.page_index]; r=p.rect
            rect=(r.width*.15,r.height*.42,r.width*.85,r.height*.42+size*3)
            self._perform(lambda:self.pdf.adicionar_texto(self.page_index,text,rect,size,color),'Texto não adicionado')
    def delete_selected(self):
        if not self.pdf:return
        el=self.canvas.selected_element()
        if not el:
            QMessageBox.information(self,'Excluir','Selecione um texto ou uma fotografia na página.');return
        if QMessageBox.question(self,'Confirmar exclusão','Remover o elemento selecionado?')!=QMessageBox.StandardButton.Yes:return
        self._perform(lambda:self.pdf.excluir_texto(self.page_index,el) if el['kind']=='text' else self.pdf.excluir_imagem(self.page_index,el),'Exclusão não aplicada')
    def drop_image(self,path,drop):
        if not self.pdf:return
        target=drop.get('target'); fit='cover' if self.fit_combo.currentIndex()==0 else 'contain'
        if target and target['kind']=='image':
            op=lambda:self.pdf.substituir_imagem(self.page_index,target,path,fit)
            msg='Fotografia substituída mantendo o quadro original.'
        else:
            p=self.pdf.doc[self.page_index]; w,h=180,135; x,y=drop['x'],drop['y']
            x=max(0,min(x-w/2,p.rect.width-w)); y=max(0,min(y-h/2,p.rect.height-h))
            op=lambda:self.pdf.adicionar_imagem(self.page_index,path,(x,y,min(x+w,p.rect.width),min(y+h,p.rect.height)),fit)
            msg='Fotografia adicionada à página.'
        if self._perform(op,'Foto não inserida'): self.statusBar().showMessage(msg,5000)
    def move_element(self,el,x,y):
        if not self.pdf:return
        self._perform(lambda:self.pdf.mover_elemento(self.page_index,el,x,y),'Movimento não aplicado')
    def undo(self):
        if not self.history:return
        data=self.history.undo()
        if data:self.pdf=DocumentoPDF.de_bytes(data,self.pdf.source_path); self.render()
        self._update_actions()
    def redo(self):
        if not self.history:return
        data=self.history.redo()
        if data:self.pdf=DocumentoPDF.de_bytes(data,self.pdf.source_path); self.render()
        self._update_actions()
    def save_pdf(self):
        if not self.pdf:return
        default=Path(self.current_path).stem+'_editado.pdf' if self.current_path and str(self.current_path).lower().endswith('.pdf') else 'portfolio_editado.pdf'
        path,_=QFileDialog.getSaveFileName(self,'Salvar uma cópia do PDF',default,'Documento PDF (*.pdf)')
        if not path:return
        if not path.lower().endswith('.pdf'):path+='.pdf'
        if self.pdf.source_path and str(self.pdf.source_path).lower().endswith('.pdf') and Path(path).resolve()==Path(self.pdf.source_path).resolve():
            QMessageBox.warning(self,'Preservação do original','Escolha outro nome ou pasta. O PDF original nunca é sobrescrito pelo editor.'); return
        try:Path(path).write_bytes(self.pdf.bytes()); QMessageBox.information(self,'PDF salvo',f'Cópia exportada para:\n{path}\n\nO original não foi alterado.')
        except Exception as e:QMessageBox.critical(self,'Erro ao salvar',str(e))
    def save_project(self):
        if not self.pdf:return
        path,_=QFileDialog.getSaveFileName(self,'Salvar projeto editável','meu_portfolio.portfolio','Projeto de portfólio (*.portfolio)')
        if not path:return
        if not path.lower().endswith('.portfolio'):path+='.portfolio'
        try:salvar_projeto(path,self.pdf.bytes(),str(self.pdf.source_path or '')); self.statusBar().showMessage(f'Projeto salvo: {path}',5000)
        except Exception as e:QMessageBox.critical(self,'Erro ao salvar projeto',str(e))
    def zoom_in(self):self.fit=False; self.zoom=min(3,self.zoom*1.2); self.render()
    def zoom_out(self):self.fit=False; self.zoom=max(.3,self.zoom/1.2); self.render()
    def zoom_fit(self):self.fit=True; self.zoom=1; self.render()
    def resizeEvent(self,event):
        super().resizeEvent(event)
        if self.fit and self.pdf:self.render()
