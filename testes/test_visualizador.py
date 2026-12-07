import pymupdf
from pdf.documento import DocumentoPDF

def make_pdf(path):
    doc=pymupdf.open()
    page=doc.new_page(width=420,height=300)
    page.insert_text((40,60),'Portfólio escolar - página 1',fontsize=18)
    page=doc.new_page(width=300,height=420)
    page.insert_text((40,60),'Página 2 em orientação retrato',fontsize=14)
    page=doc.new_page(width=500,height=300)
    page.insert_text((40,60),'Página 3',fontsize=14)
    doc.save(path); doc.close()

def test_open_and_render_all_pages_without_modifying_pdf(tmp_path):
    path=tmp_path/'portfolio.pdf'; make_pdf(path); original=path.read_bytes()
    pdf=DocumentoPDF.abrir(path)
    assert pdf.paginas==3
    assert pdf.tamanho_pagina(0)==(420,300)
    assert pdf.tamanho_pagina(1)==(300,420)
    for index in range(pdf.paginas):
        pix=pdf.renderizar_pixmap(index,1.0)
        assert pix.width>0 and pix.height>0
        assert len(pix.samples)>0
    pdf.fechar()
    assert path.read_bytes()==original
