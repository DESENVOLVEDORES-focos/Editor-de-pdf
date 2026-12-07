"""Processamento e enquadramento de fotografias importadas."""
def imagem_para_quadro(path: str, ratio: float, fit: str="cover") -> bytes:
    """Normaliza EXIF e prepara a foto para o quadro sem deformar a proporção."""
    from PIL import Image, ImageOps
    import io
    with Image.open(path) as original:
        im=ImageOps.exif_transpose(original).convert("RGB")
        if fit == "cover":
            w,h=im.size; source=w/h
            if source>ratio:
                nw=max(1,int(h*ratio)); left=(w-nw)//2; im=im.crop((left,0,left+nw,h))
            else:
                nh=max(1,int(w/ratio)); top=(h-nh)//2; im=im.crop((0,top,w,top+nh))
        else:
            if im.width/im.height > ratio:
                nh=max(1,int(im.width/ratio)); canvas=Image.new("RGB", (im.width,nh), "white"); canvas.paste(im,(0,(nh-im.height)//2))
            else:
                nw=max(1,int(im.height*ratio)); canvas=Image.new("RGB", (nw,im.height), "white"); canvas.paste(im,((nw-im.width)//2,0))
            im=canvas
        out=io.BytesIO(); im.save(out, format="JPEG", quality=94, subsampling=0)
        return out.getvalue()
