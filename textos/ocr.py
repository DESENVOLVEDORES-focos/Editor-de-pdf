"""OCR opcional para PDFs digitalizados. Requer pytesseract e Tesseract OCR instalado."""
from PIL import Image
import io

def reconhecer_palavras(png_bytes: bytes, page_width: float, page_height: float, lang='por'):
    try:
        import pytesseract
        from pytesseract import Output
    except ImportError as exc:
        raise RuntimeError('OCR opcional ausente. Instale pytesseract e o Tesseract OCR no Windows para reconhecer páginas digitalizadas.') from exc
    image=Image.open(io.BytesIO(png_bytes)).convert('RGB')
    try: data=pytesseract.image_to_data(image,lang=lang,output_type=Output.DICT)
    except Exception as exc:
        raise RuntimeError('Não foi possível executar o Tesseract. Confirme que o programa Tesseract e o idioma português estão instalados.') from exc
    sx=page_width/image.width; sy=page_height/image.height; result=[]
    for i,text in enumerate(data['text']):
        text=text.strip()
        if not text or int(data['conf'][i])<25: continue
        x,y,w,h=(data[k][i] for k in ('left','top','width','height'))
        result.append({'kind':'text','id':f'ocr-{i}','rect':(x*sx,y*sy,(x+w)*sx,(y+h)*sy),'text':text,
          'size':max(6,h*sy*.78),'font':'helv','color':0,'flags':0,'origin':(x*sx,(y+h)*sy),'ocr':True})
    return result
