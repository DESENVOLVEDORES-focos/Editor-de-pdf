"""Formato .portfolio (ZIP): PDF atual e metadados de retomada."""
import json, zipfile
from datetime import datetime, timezone
from pathlib import Path

def salvar_projeto(path: str, pdf_data: bytes, source_name: str=""):
    meta={"format":"editor-portfolios", "version":1, "source_name":source_name,
          "saved_at":datetime.now(timezone.utc).isoformat()}
    with zipfile.ZipFile(path,"w",zipfile.ZIP_DEFLATED) as z:
        z.writestr("documento.pdf", pdf_data)
        z.writestr("projeto.json", json.dumps(meta,ensure_ascii=False,indent=2))

def abrir_projeto(path: str):
    with zipfile.ZipFile(path) as z:
        names=set(z.namelist())
        if "documento.pdf" not in names: raise ValueError("Arquivo de projeto inválido: PDF não encontrado.")
        return z.read("documento.pdf"), json.loads(z.read("projeto.json")) if "projeto.json" in names else {}
