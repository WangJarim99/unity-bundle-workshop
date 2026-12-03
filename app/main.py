import os, tempfile, shutil, logging
from pathlib import Path
from collections import Counter
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import UnityPy

logging.basicConfig(level=logging.INFO)
log=logging.getLogger("ubw")
MAX_BYTES=100*1024*1024
BASE=Path(__file__).parent
app=FastAPI(title="Unity Bundle Workshop API",version="0.2.0")

@app.get("/api/health")
def health():
    return {"ok":True,"parser":"UnityPy","stage":"1B"}

@app.post("/api/inspect")
async def inspect_bundle(file: UploadFile=File(...)):
    name=Path(file.filename or "upload.bin").name
    suffix=Path(name).suffix[:16]
    tmp=None
    try:
        with tempfile.NamedTemporaryFile(delete=False,suffix=suffix) as f:
            tmp=Path(f.name)
            total=0
            while True:
                chunk=await file.read(1024*1024)
                if not chunk: break
                total+=len(chunk)
                if total>MAX_BYTES: raise HTTPException(413,"File melebihi batas 100 MB.")
                f.write(chunk)
        if total==0: raise HTTPException(400,"File kosong.")
        try:
            env=UnityPy.load(str(tmp))
        except Exception as e:
            log.exception("UnityPy load failed")
            raise HTTPException(422,"UnityPy tidak dapat membuka file ini. Periksa apakah file merupakan AssetBundle/serialized Unity yang didukung. Detail: "+str(e)[:500])
        objects=[]
        counts=Counter()
        warnings=[]
        for obj in env.objects:
            try:
                typ=getattr(getattr(obj,"type",None),"name",None) or str(getattr(obj,"type","Unknown"))
                path_id=getattr(obj,"path_id",None)
                data=obj.read()
                obj_name=getattr(data,"name",None) or getattr(data,"m_Name",None) or ""
                if not isinstance(obj_name,str): obj_name=str(obj_name)
                container=""
                try:
                    container=str(getattr(obj,"container","") or "")
                except Exception: pass
                objects.append({"name":obj_name[:256],"path_id":str(path_id) if path_id is not None else "","type":typ,"container":container[:256]})
                counts[typ]+=1
            except Exception as e:
                warnings.append("Satu objek gagal dibaca: "+str(e)[:180])
        # Environment files are useful diagnostics but not every UnityPy release exposes the same shape.
        file_names=[]
        try:
            file_names=[str(getattr(x,"name",x)) for x in env.files.values()]
        except Exception: pass
        version=""
        try:
            version=str(getattr(env,"version","") or "")
        except Exception: pass
        header={}
        try:
            with tmp.open("rb") as header_file:\n                signature=header_file.read(7)\n            header={"signature":"UnityFS" if signature==b"UnityFS" else "Tidak teridentifikasi sebagai UnityFS"}
        except Exception: pass
        return {
            "status":"Selesai" if objects else "Tidak ada objek terbaca",
            "file_name":name,"file_size":total,"unity_version":version or "Tidak tersedia dari parser",
            "serialized_file_count":len(file_names),"files":file_names,
            "total_objects":len(objects),"type_counts":dict(counts),
            "objects":objects[:10000],"warnings":warnings[:100],"errors":[],
            "header":header,
            "notice":"Tahap 1B hanya membaca metadata objek. Belum mengekspor atau mengubah aset."
        }
    finally:
        await file.close()
        if tmp:
            try: tmp.unlink(missing_ok=True)
            except Exception: pass

app.mount("/",StaticFiles(directory=str(BASE/"app"),html=True),name="frontend")
