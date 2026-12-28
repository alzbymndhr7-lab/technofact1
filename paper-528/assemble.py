"""Run python3 assemble.py to reconstruct the approved download before publishing."""
from pathlib import Path
import hashlib, io, zipfile
base=Path(__file__).resolve().parent
name="TechnoFact-Paper-528.zip"
data=b"".join((base/f"{name}.part{i:02d}").read_bytes() for i in range(10))
if hashlib.sha256(data).hexdigest()!="e4e2866eea0dba76cfd7c66e772f278b97130f576f8cb2f2d93b6bba3056f96a":
    raise ValueError("Unexpected archive digest")
with zipfile.ZipFile(io.BytesIO(data)) as archive:
    if archive.testzip() or len(archive.namelist())!=539:
        raise ValueError("Archive check failed")
out=base/name
if not out.exists():
    with out.open("xb") as f:
        f.write(data)
elif out.read_bytes()!=data:
    raise FileExistsError(out)
print("Verified",out)
