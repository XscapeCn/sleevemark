"""Create the extension package and website from the flat repository."""
import json
import shutil
import zipfile
from pathlib import Path

base=Path(__file__).resolve().parent
out=base/'dist'
out.mkdir(exist_ok=True)
manifest=json.loads((base/'manifest.json').read_text())
files=['manifest.json','popup.html','popup.js','badge.css','samples.json',
       *manifest['content_scripts'][0]['js'],manifest['background']['service_worker'],*manifest['icons'].values()]
site=['index.html','privacy.html','site.css','site.js','mark.svg']
for name in site:
    shutil.copyfile(base/name,out/name)
shutil.copyfile(base/'samples.json',out/'ratings.json')
with zipfile.ZipFile(out/f"SleeveMark-{manifest['version']}.zip",'w',zipfile.ZIP_DEFLATED) as z:
    for name in files:
        z.write(base/name,name)
with zipfile.ZipFile(out/'SleeveMark-source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name in [*files,*site,'README.md','build.py']:
        z.write(base/name,'sleevemark/'+name)
