"""Rebuild resources from local sources. No network access."""
from pathlib import Path
import hashlib,json,subprocess,re,shutil,os,datetime
from pypdf import PdfReader
base=Path(__file__).resolve().parents[2] / "resources"
base.mkdir(exist_ok=True)
os.chdir(base)
source=base.parent/'planetum'
plaud=base.parent/'plaud'
assets={a[0]:a[1:] for a in map(str.split,(source/'files').read_text().splitlines()) if a}
previous={r['id']:r for r in json.loads(Path('index.json').read_text())['items']} if Path('index.json').exists() else {}
records=[]
used=set()
def copy(p,target):
 target.parent.mkdir(exist_ok=True,parents=True)
 if not target.exists() or (p.stat().st_size,p.stat().st_mtime_ns)!=(target.stat().st_size,target.stat().st_mtime_ns):
  tmp=target.with_name(target.name+'.tmp')
  shutil.copy2(p,tmp)
  tmp.replace(target)
 return target.as_posix()
for row in Path(__file__).resolve().with_name('catalog.tsv').read_text().splitlines():
 if not row.strip():continue
 key,date,title,*extra=row.split('\t')
 slug=extra[0] if extra else ''
 override=extra[1:]
 number=re.match(r'^(\d+)-',key)
 kind='course' if number else 'bonus'
 root=Path(kind,key)
 root.mkdir(exist_ok=True,parents=True)
 src=source/key
 post='https://sfera.planetum.cz/c/ak1-materialy/'+slug if slug else None
 vid,*files=assets.get(key,[None])
 item=dict(id=key,number=int(number[1]) if number else None,kind=kind,date=date,title=title,post=post,
  youtube='https://www.youtube.com/watch?v='+vid if vid else None,video=None,duration_seconds=None,transcript=None,pdfs=[],plaud=None)
 if key=='10b-betlemska-hvezda':item['related_to']='10-zima'
 if key=='04-podzim':item['note']='The Plaud transcript extends past 91 minutes. The posted video runs about 45 minutes. Timestamps are independent.'
 for f in files[::2]:
  if not (src/f).is_file():continue
  role='exam_list' if f.startswith('souhvezdi') else 'notes' if 'skripta' in f or f=='01_uvod.pdf' else 'slides'
  item['pdfs'].append(dict(path=copy(src/f,root/'pdf'/f),pages=len(PdfReader(src/f).pages),role=role))
 videos=[v for v in src.glob('lecture.*') if v.stem=='lecture' and v.suffix in ('.mkv','.webm','.mp4')]
 if videos:
  v,=videos
  duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',v]))
  item.update(video=copy(v,root/('video'+v.suffix)),duration_seconds=round(duration,3))
  if (src/'transcript.txt').exists():
   item['transcript']={ext:copy(src/('transcript.'+ext),root/('transcript.'+ext)) for ext in ['txt','srt','json']}
 candidates=list(plaud.glob(date[5:]+' *.txt')) if number or key=='astrofotografie' else []
 if override:
  candidates=[] if override[0]=='-' else [plaud/override[0]]
 if len(candidates)==1 and candidates[0] not in used:
  f=candidates[0]
  used.add(f)
  times=re.findall(r'(?m)^(\d+):(\d+) Speaker',f.read_text())
  item['plaud']=dict(path=copy(f,root/'plaud.txt'),original=f.name,last_marker_seconds=sum(int(t)*m for t,m in zip(times[-1],(60,1))) if times else None)
 item['status']='available' if item['video'] or item['pdfs'] or item['plaud'] else 'scheduled' if datetime.date.fromisoformat(date)>datetime.date.today() else 'pending'
 done=item['transcript'] is not None
 item['download_status']='complete' if videos else 'partial' if list(src.glob('lecture.*.part')) else 'pending' if vid else 'no_video'
 item['transcription']={'status':'complete' if done else 'pending' if vid else 'no_video','completed_at':datetime.datetime.fromtimestamp((src/'transcript.txt').stat().st_mtime).astimezone().isoformat(timespec='seconds') if done else None,'model':'mlx-community/whisper-large-v3-mlx' if done else None,'engine':'mlx-whisper 0.4.3' if done else None,'device':'Apple Metal FP16' if done else None,'language':'cs'}
 if done:
  digest=hashlib.sha256((src/'transcript.txt').read_bytes()).hexdigest()
  old=previous.get(key,{}).get('transcription',{})
  if old.get('sha256')==digest and old.get('completed_at')==item['transcription']['completed_at']:
   item['transcription']=old
  item['transcription']['sha256']=digest
  item['transcription']['timestamp_source']='original transcript.txt modification time'
  item['transcription']['video_id']=vid
  last=json.loads((src/'transcript.json').read_text())[-1]
  if last.get('original_completion'):
   item['transcription'].update(completed_at=last['original_completion'],review=last['review'])
 item['plaud_status']='matched' if item['plaud'] else 'no_file' if number and item['status']=='available' else 'not_supplied'
 if item['plaud'] and item['duration_seconds'] and item['plaud']['last_marker_seconds'] is not None:
  delta=item['plaud']['last_marker_seconds']-item['duration_seconds']
  item['timing']={'independent_clocks':True,'plaud_last_marker_minus_video_seconds':round(delta,1),'difference_over_5min':abs(delta)>300}
 records.append(item)
assert len(records)==len({r['id'] for r in records})
counts={k:sum(bool(r[k]) for r in records) for k in ['video','transcript','plaud']}
counts['pdfs']=sum(len(r['pdfs']) for r in records)
index=dict(schema_version=1,course='AK1 2026/27',language='cs',model='mlx-community/whisper-large-v3-mlx',counts=counts,items=records,unmatched_plaud=sorted(f.name for f in plaud.glob('*.txt') if f not in used))
Path('index.tmp').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
Path('index.tmp').replace('index.json')
print(counts,index['unmatched_plaud'])
