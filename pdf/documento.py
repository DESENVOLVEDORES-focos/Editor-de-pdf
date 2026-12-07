"""Abertura e renderização somente leitura de documentos PDF."""
from pathlib import Path
import pymupdf

class DocumentoPDF:
    def __init__(self, path: str | Path):
        self.path = Path(path)
        if self.path.suffix.lower() != '.pdf':
            raise ValueError('Selecione um arquivo PDF.')
        self.doc = pymupdf.open(str(self.path))
        if self.doc.is_encrypted and not self.doc.authenticate(''):
            self.doc.close()
            raise ValueError('Este PDF está protegido por senha. Remova a proteção antes de abrir.')

    @classmethod
    def abrir(cls, path: str | Path) -> 'DocumentoPDF':
        return cls(path)

    @property
    def paginas(self) -> int:
        return len(self.doc)

    def tamanho_pagina(self, index: int) -> tuple[float, float]:
        rect = self.doc[index].rect
        return rect.width, rect.height

    def renderizar_pixmap(self, index: int, escala: float = 1.0):
        return self.doc[index].get_pixmap(matrix=pymupdf.Matrix(escala, escala), alpha=False)

    def fechar(self) -> None:
        if self.doc:
            self.doc.close()
