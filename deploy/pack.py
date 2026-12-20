#!/usr/bin/env python3
"""Packs site/ for deploy.ps1: carsearch.zip, its checksum and the script itself. Usage: pack.py [OUTDIR], default dist/"""
import hashlib, shutil, sys, zipfile
from pathlib import Path
here = Path(__file__).resolve().parent; site = here.parent / 'site'
out = Path(sys.argv[1]) if len(sys.argv) > 1 else here.parent / 'dist'; out.mkdir(parents=True, exist_ok=True)
package = out / 'carsearch.zip'; package.unlink(missing_ok=True)
with zipfile.ZipFile(package, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(site.rglob('*')):
        if f.is_file(): z.write(f, f.relative_to(site).as_posix())
(out / 'carsearch.sha256').write_text(hashlib.sha256(package.read_bytes()).hexdigest())
shutil.copyfile(here / 'deploy.ps1', out / 'deploy.ps1')
print('packed', package, package.stat().st_size, 'bytes')
