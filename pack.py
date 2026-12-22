from pathlib import Path
import base64,zipfile
p=Path('site')
def read(name):return (p/name).read_text(encoding='utf8')
css=read('main.css').replace('url(font.woff2)','url(data:font/woff2;base64,'+base64.b64encode((p/'font.woff2').read_bytes()).decode()+')')
s=read('index.html').replace('<link rel="stylesheet" href="main.css">','<style>'+css+'</style>')
for f in ['data.js','app.js']:s=s.replace('<script src="'+f+'"></script>','<script>'+read(f)+'</script>')
Path('SUARA.html').write_text(s+'\n<!--'+read('OFL.md')+'-->',encoding='utf8')
with zipfile.ZipFile('SUARA.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in [*p.iterdir(),*[Path(s) for s in ['README.md','fetch.py','sources.py','model.py','aggregate.py','pack.py','.gitignore']]]:z.write(f)
