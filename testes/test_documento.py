import fitz
from PIL import Image
from pdf.documento import DocumentoPDF
from ferramentas.historico import Historico
from projetos.formato import salvar_projeto, abrir_projeto

def make_pdf(path):
    doc=fitz.open()
    p=doc.new_page(width=420,height=300); p.insert_text((40,60),'Portfolio escolar',fontsize=18); p.insert_text((40,100),'Primeira pagina',fontsize=12)
    p=doc.new_page(width=420,height=300); p.insert_text((40,60),'Segunda pagina',fontsize=14)
    doc.save(path); doc.close()

def make_photo(path,color):
    Image.new('RGB',(160,100),color).save(path)

def test_multi_page_text_export_preserves_original(tmp_path):
    src=tmp_path/'original.pdf'; make_pdf(src); original=src.read_bytes()
    pdf=DocumentoPDF.abrir(src); assert pdf.paginas==2
    text=pdf.elementos(0)['textos'][0]
    pdf.editar_texto(0,text,'Portfólio editado',size=16,color=(.1,.2,.3))
    out=tmp_path/'edited.pdf'; out.write_bytes(pdf.bytes())
    reopened=fitz.open(out); assert 'Portfólio editado' in reopened[0].get_text(); assert reopened.page_count==2
    assert src.read_bytes()==original

def test_image_replace_keeps_frame_and_add_photo(tmp_path):
    src=tmp_path/'withphoto.pdf'; photo=tmp_path/'old.jpg'; new=tmp_path/'new.jpg'; make_photo(photo,'red'); make_photo(new,'blue')
    doc=fitz.open(); page=doc.new_page(width=400,height=300); page.insert_image(fitz.Rect(50,70,220,180),filename=str(photo)); doc.save(src); doc.close()
    pdf=DocumentoPDF.abrir(src); image=pdf.elementos(0)['imagens'][0]; rect=image['rect']
    pdf.substituir_imagem(0,image,str(new)); assert pdf.elementos(0)['imagens'][0]['rect']==rect
    pdf.adicionar_imagem(0,str(photo),(250,80,350,150)); assert len(pdf.elementos(0)['imagens'])==2
    moving=next(e for e in pdf.elementos(0)['imagens'] if e['rect']==rect); pdf.mover_elemento(0,moving,60,75)
    moved=next(e for e in pdf.elementos(0)['imagens'] if abs(e['rect'][0]-60)<.1)
    assert abs(moved['rect'][0]-60)<.1 and abs(moved['rect'][1]-75)<.1
    pdf.redimensionar_imagem(0,moved,180,110)
    resized=next(e for e in pdf.elementos(0)['imagens'] if abs(e['rect'][0]-60)<.1)
    assert abs(resized['rect'][2]-240)<.1 and abs(resized['rect'][3]-185)<.1
    pdf.girar_imagem(0,resized)
    out=tmp_path/'images.pdf'; out.write_bytes(pdf.bytes()); assert fitz.open(out).page_count==1

def test_history_undo_redo_and_project_roundtrip(tmp_path):
    src=tmp_path/'source.pdf'; make_pdf(src); initial=src.read_bytes(); history=Historico(initial)
    history.push(b'edited'); assert history.undo()==initial; assert history.redo()==b'edited'
    project=tmp_path/'resume.portfolio'; salvar_projeto(project,initial,'source.pdf')
    data,meta=abrir_projeto(project); assert data==initial and meta['source_name']=='source.pdf'
