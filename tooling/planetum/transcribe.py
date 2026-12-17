from pathlib import Path
import os

os.chdir(Path(__file__).resolve().parents[2] / "planetum")
import time, json, subprocess, traceback
import numpy as np
import mlx.core as mx
from mlx_whisper.load_models import load_model
from mlx_whisper.audio import log_mel_spectrogram
from mlx_whisper.decoding import decode
assert mx.metal.is_available()
model=load_model('model',mx.float16)
def stamp(t):
 h,r=divmod(round(t*1000),3600000)
 m,r=divmod(r,60000)
 return f'{h:02}:{m:02}:{r//1000:02},{r%1000:03}'
def run(d,v):
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(v),'-vn','-ar','16000','-ac','1','-f','f32le','-']),np.float32)
 print(d,len(x)/16000)
 # Cut at quiet 160 ms intervals to avoid splitting words.
 energy=np.mean(x[:len(x)//320*320].reshape(-1,320)**2,axis=1)
 quiet=np.convolve(energy,np.ones(8)/8,'same')
 spans=[]
 a=0
 while len(x)-a>480000:
  lo=a//320+1100
  b=(lo+np.argmin(quiet[lo:lo+390]))*320
  spans.append((a,b))
  a=b
 spans.append((a,len(x)))
 out=d/'transcript.json'
 rows=json.loads(out.read_text()) if out.exists() else []
 for i in range(len(rows),len(spans),24):
  batch=spans[i:i+24]
  mel=mx.stack([log_mel_spectrogram(x[a:b],128,padding=480000-b+a) for a,b in batch]).astype(mx.float16)
  opts=dict(language='cs',task='transcribe',without_timestamps=True,fp16=True)
  results=decode(model,mel,**opts)
  for j,((a,b),r) in enumerate(zip(batch,results)):
   if (r.compression_ratio>2.25 or r.avg_logprob < -1 or len(r.tokens)>=220) and r.no_speech_prob<0.6:
    alt=decode(model,mel[j],temperature=0.4,**opts)
    if alt.compression_ratio<r.compression_ratio or alt.avg_logprob>r.avg_logprob:r=alt
   text='' if r.no_speech_prob>0.6 and r.avg_logprob<-0.75 else r.text.strip()
   rows.append(dict(start=a/16000,end=b/16000,text=text,logprob=float(r.avg_logprob),compression=float(r.compression_ratio)))
  tmp=out.with_suffix('.tmp')
  tmp.write_text(json.dumps(rows,ensure_ascii=False,indent=2))
  tmp.replace(out)
  print(d,len(rows),len(spans),time.ctime())
 lines=[r for r in rows if r['text']]
 (d/'transcript.srt').write_text(''.join(f"{n}\n{stamp(r['start'])} --> {stamp(r['end'])}\n{r['text']}\n\n" for n,r in enumerate(lines,1)))
 (d/'transcript.txt').write_text('\n\n'.join(f"[{stamp(r['start'])[:8]}] {r['text']}" for r in lines)+'\n')
for line in open('files'):
 d=Path(line.split()[0])
 if (d/'transcript.txt').exists():continue
 for k in range(600):
  videos=[p for p in d.glob('lecture.*') if p.suffix in ('.webm','.mp4','.mkv') and p.stem=='lecture']
  if videos and not list(d.glob('*.temp.*')):break
  if (d/'download.log').exists() and 'ERROR:' in (d/'download.log').read_text().strip().split('\n')[-1]:break
  time.sleep(5)
 if videos:run(d,videos[0])
