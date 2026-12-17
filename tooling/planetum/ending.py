from pathlib import Path
import os

os.chdir(Path(__file__).resolve().parents[2] / "planetum")
import json,datetime
d=Path('10-zima')
j,t,s=[d/('transcript.'+ext) for ext in ['json','txt','srt']]
rows=json.loads(j.read_text())
r=rows[-1]
credit='Titulky vytvořil JohnyX.'
assert r['text']==credit and t.read_text().strip().endswith(credit) and s.read_text().strip().endswith(credit)
r['excluded_text']=r['text']
r['text']=''
r['review']='Likely spurious credit in quiet audio after farewell.'
r['original_completion']=datetime.datetime.fromtimestamp(t.stat().st_mtime).astimezone().isoformat(timespec='seconds')
j.write_text(json.dumps(rows,ensure_ascii=False,indent=2))
t.write_text(t.read_text().strip().rsplit('\n\n',1)[0]+'\n')
s.write_text(s.read_text().strip().rsplit('\n\n',1)[0]+'\n\n')
