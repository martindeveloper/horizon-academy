from pathlib import Path
import json,hashlib,subprocess
root=Path(__file__).resolve().parents[2] / "resources"
idx=json.loads((root/'index.json').read_text())
def same(a,b):
 assert a.stat().st_size==b.stat().st_size
 assert hashlib.file_digest(a.open('rb'),'sha256').digest()==hashlib.file_digest(b.open('rb'),'sha256').digest(),a
for r in idx['items']:
 src=root.parent/'planetum'/r['id']
 if r['plaud']:same(root/r['plaud']['path'],root.parent/'plaud'/r['plaud']['original'])
 for p in r['pdfs']:same(root/p['path'],src/Path(p['path']).name)
 if not r['youtube']:continue
 assert r['video'] and r['transcript'],r['id']
 v=root/r['video']
 same(v,src/('lecture'+v.suffix))
 for fmt,p in r['transcript'].items():same(root/p,src/('transcript.'+fmt))
 meta=r['transcription']
 assert meta['model'] and meta['completed_at'] and meta['sha256']==hashlib.sha256((src/'transcript.txt').read_bytes()).hexdigest()
 print(r['id'],meta['completed_at'],round(r['duration_seconds']),r['plaud_status'],flush=True)
print(idx['counts'])
