"""Leitura e edição segura de PDFs usando PyMuPDF. Coordenadas sempre em pontos PDF."""
from __future__ import annotations
import pymupdf as fitz
from pathlib import Path
from typing import Any
from imagens.processamento import imagem_para_quadro

class DocumentoPDF:
    def __init__(self, data: bytes, source_path: str | None = None):
        self._data = data
        self.source_path = source_path
        self.doc = fitz.open(stream=data, filetype="pdf")
        if self.doc.is_encrypted and not self.doc.authenticate(""):
            raise ValueError("Este PDF está protegido por senha. Remova a proteção antes de editar.")

    @classmethod
    def abrir(cls, path: str | Path) -> "DocumentoPDF":
        p = Path(path)
        if p.suffix.lower() != ".pdf":
            raise ValueError("Selecione um arquivo PDF.")
        return cls(p.read_bytes(), str(p))

    @classmethod
    def de_bytes(cls, data: bytes, source_path=None):
        return cls(data, source_path)

    def bytes(self) -> bytes:
        return self.doc.tobytes(garbage=4, deflate=True)

    @property
    def paginas(self): return len(self.doc)

    def pagina_info(self, index: int) -> dict[str, Any]:
        p = self.doc[index]
        return {"largura": p.rect.width, "altura": p.rect.height, "rotacao": p.rotation}

    def renderizar(self, index: int, escala: float = 1.4) -> bytes:
        pix = self.doc[index].get_pixmap(matrix=fitz.Matrix(escala, escala), alpha=False)
        return pix.tobytes("png")

    def elementos(self, index: int) -> dict[str, list[dict[str, Any]]]:
        page = self.doc[index]
        textos = []
        # Span-level selection gives the user precise text targets rather than a flat page.
        for block_no, block in enumerate(page.get_text("dict")["blocks"]):
            if block.get("type") != 0: continue
            for line_no, line in enumerate(block.get("lines", [])):
                for span_no, span in enumerate(line.get("spans", [])):
                    if not span.get("text", "").strip(): continue
                    textos.append({"kind":"text", "id":f"t{block_no}-{line_no}-{span_no}",
                        "rect":tuple(span["bbox"]), "text":span["text"], "size":span["size"],
                        "font":span["font"], "color":span["color"], "flags":span.get("flags",0),
                        "origin":tuple(span.get("origin", (span["bbox"][0], span["bbox"][3]))),
                        "block":block_no})
        imagens = []
        seen=set()
        for info in page.get_images(full=True):
            xref=info[0]
            for n, rect in enumerate(page.get_image_rects(xref, transform=False)):
                r=tuple(round(v,2) for v in rect)
                if r in seen or rect.is_empty: continue
                seen.add(r)
                imagens.append({"kind":"image", "id":f"i{xref}-{n}", "xref":xref, "rect":r})
        return {"textos":textos, "imagens":imagens}

    def editar_texto(self, index: int, target: dict, texto: str, size: float | None=None,
                     color: tuple[float,float,float] | None=None, align: int=0) -> None:
        page=self.doc[index]; rect=fitz.Rect(target["rect"])
        # Redact only the selected span. The original PDF remains untouched on disk.
        page.add_redact_annot(fitz.Rect(rect.x0-0.6, rect.y0-0.5, rect.x1+0.6, rect.y1+0.5), fill=(1,1,1), cross_out=False)
        page.apply_redactions(images=0, graphics=0, text=0)
        if texto:
            font_size=max(4.0, min(float(size or target["size"]), 96.0))
            rgb=color or self._rgb(target["color"])
            # baseline is retained where possible; textbox supports wrapping within source area.
            baseline=target.get("origin", (rect.x0, rect.y1))
            box=fitz.Rect(rect.x0, rect.y0, max(rect.x1, rect.x0+font_size), max(rect.y1+font_size*.35, rect.y0+font_size))
            font="hebo" if "bold" in target.get("font", "").lower() else "helv"
            result=page.insert_textbox(box, texto, fontsize=font_size, fontname=font, color=rgb,
                                        align=max(0,min(align,2)), overlay=True)
            if result < 0: raise ValueError('O texto não cabe na área original. Reduza a fonte ou aumente a área antes de exportar.')

    def substituir_imagem(self, index: int, target: dict, image_path: str, fit: str="cover") -> None:
        page=self.doc[index]; rect=fitz.Rect(target["rect"])
        erase=fitz.Rect(rect.x0-3,rect.y0-3,rect.x1+3,rect.y1+3)
        page.add_redact_annot(erase, fill=None, cross_out=False)
        # Remove image pixels in target rectangle but preserve vector art/text around it.
        try: page.apply_redactions(images=2, graphics=0, text=0)
        except TypeError: page.apply_redactions(images=2)
        data=imagem_para_quadro(image_path, rect.width/rect.height, fit)
        page.insert_image(rect, stream=data, overlay=True, keep_proportion=False)

    def adicionar_imagem(self, index: int, image_path: str, rect: tuple[float,float,float,float], fit="contain"):
        r=fitz.Rect(rect); data=imagem_para_quadro(image_path, r.width/r.height, fit)
        self.doc[index].insert_image(r, stream=data, overlay=True, keep_proportion=False)

    def excluir_imagem(self, index: int, target: dict):
        page=self.doc[index]; r=fitz.Rect(target["rect"])
        page.add_redact_annot(fitz.Rect(r.x0-3,r.y0-3,r.x1+3,r.y1+3), fill=None, cross_out=False)
        try: page.apply_redactions(images=2, graphics=0, text=0)
        except TypeError: page.apply_redactions(images=2)

    def _rewrite_image(self, index: int, target: dict, rect, rotate=0):
        page=self.doc[index]; old=fitz.Rect(target["rect"])
        extracted=self.doc.extract_image(target["xref"])
        if not extracted or not extracted.get("image"):
            raise ValueError("Não foi possível extrair a fotografia para editá-la.")
        page.add_redact_annot(fitz.Rect(old.x0-3,old.y0-3,old.x1+3,old.y1+3),fill=None,cross_out=False)
        try: page.apply_redactions(images=2,graphics=0,text=0)
        except TypeError: page.apply_redactions(images=2)
        page.insert_image(rect,stream=extracted["image"],overlay=True,keep_proportion=False,rotate=rotate)

    def girar_imagem(self, index: int, target: dict):
        self._rewrite_image(index,target,fitz.Rect(target["rect"]),rotate=90)

    def redimensionar_imagem(self, index: int, target: dict, width: float, height: float):
        old=fitz.Rect(target["rect"])
        self._rewrite_image(index,target,fitz.Rect(old.x0,old.y0,old.x0+width,old.y0+height))

    def mover_elemento(self, index: int, target: dict, x: float, y: float):
        page=self.doc[index]; old=fitz.Rect(target["rect"]); new=fitz.Rect(x,y,x+old.width,y+old.height)
        if target["kind"] == "image":
            extracted=self.doc.extract_image(target["xref"])
            if not extracted or not extracted.get("image"):
                raise ValueError("Não foi possível extrair a fotografia para movê-la.")
            page.add_redact_annot(fitz.Rect(old.x0-3,old.y0-3,old.x1+3,old.y1+3),fill=None,cross_out=False)
            try: page.apply_redactions(images=2,graphics=0,text=0)
            except TypeError: page.apply_redactions(images=2)
            page.insert_image(new,stream=extracted["image"],overlay=True,keep_proportion=False)
        else:
            page.add_redact_annot(fitz.Rect(old.x0-.6,old.y0-.5,old.x1+.6,old.y1+.5),fill=(1,1,1),cross_out=False)
            page.apply_redactions(images=0,graphics=0,text=0)
            if target.get("text", ""):
                size=max(4,float(target.get("size",12))); font="hebo" if "bold" in target.get("font","").lower() else "helv"
                page.insert_textbox(new,target["text"],fontsize=size,fontname=font,color=self._rgb(target.get("color",0)),overlay=True)

    def redimensionar_texto(self, index: int, target: dict, width: float, height: float):
        page=self.doc[index]; old=fitz.Rect(target['rect']); new=fitz.Rect(old.x0,old.y0,old.x0+width,old.y0+height)
        page.add_redact_annot(fitz.Rect(old.x0-.6,old.y0-.5,old.x1+.6,old.y1+.5),fill=(1,1,1),cross_out=False)
        page.apply_redactions(images=0,graphics=0,text=0)
        if target.get('text'):
            font='hebo' if 'bold' in target.get('font','').lower() else 'helv'
            result=page.insert_textbox(new,target['text'],fontsize=max(4,float(target.get('size',12))),fontname=font,
                color=self._rgb(target.get('color',0)),overlay=True)
            if result < 0: raise ValueError('O texto não cabe na área informada. Escolha uma área maior ou reduza a fonte.')

    def adicionar_texto(self, index: int, texto: str, rect: tuple[float,float,float,float], size=16, color=(0,0,0)):
        result=self.doc[index].insert_textbox(fitz.Rect(rect), texto, fontsize=size, fontname="helv", color=color, overlay=True)
        if result < 0: raise ValueError('O texto é longo demais para a área disponível. Tente uma frase menor ou reduza o tamanho da fonte.')

    def excluir_texto(self, index: int, target: dict):
        page=self.doc[index]; r=fitz.Rect(target["rect"])
        page.add_redact_annot(fitz.Rect(r.x0-0.6,r.y0-0.5,r.x1+0.6,r.y1+0.5),fill=(1,1,1),cross_out=False)
        page.apply_redactions(images=0, graphics=0, text=0)

    @staticmethod
    def _rgb(color: int):
        return (((color>>16)&255)/255, ((color>>8)&255)/255, (color&255)/255)

