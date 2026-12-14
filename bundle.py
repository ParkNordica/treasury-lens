"""Create one standalone file with the cached edition, sources and refresh control."""
import json
from pathlib import Path

folder = Path(__file__).resolve().parent
html = (folder / 'index.html').read_text()
css = (folder / 'style.css').read_text()
model = (folder / 'model.mjs').read_text().replace('export ', '')
app = (folder / 'app.mjs').read_text().split('\n',1)[1]
records = {str(p.relative_to(folder)):json.loads(p.read_text()) for p in (folder / 'data').glob('*.json')}
begin, end = app.index('const data = async path'), app.index('async function start()')
app = app[:begin] + 'const embedded = '+json.dumps(records)+';\nconst data = async path => embedded[path];\n' + app[end:]
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html=html.replace('<script type="module" src="app.mjs"></script>','<script type="module">'+model+'\n'+app+'</script>')
from urllib.parse import quote
html=html.replace('href="data/filings.json" download','href="data:application/json;charset=utf-8,'+quote(json.dumps(records['data/filings.json'],indent=2))+'" download="filings.json"')
(folder/'Treasury-Lens.html').write_text(html)
