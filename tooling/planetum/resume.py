import subprocess as sp,sys,concurrent.futures as cf
from pathlib import Path
import os

os.chdir(Path(__file__).resolve().parents[2] / "planetum")
pdf=[]
for line in open('files'):
 d,v,*a=line.split()
 if (Path(d)/"transcript.txt").exists():continue
 Path(d).mkdir(exist_ok=True)
 pdf.extend((Path(d)/f,k) for f,k in zip(a[::2],a[1::2]))
 if 'video' in sys.argv:
  with open(d+'/download.log','a') as log:
   rc=sp.call(['.venv/bin/yt-dlp','--js-runtimes','node','--concurrent-fragments','5','--no-playlist',*(['-f','616+251'] if d=='06-zeme' and list(Path(d).glob('*.ytdl')) else []),'--no-progress','-o',d+'/lecture.%(ext)s','https://www.youtube.com/watch?v='+v],stdout=log,stderr=log)
   print(d,rc,flush=True)
def get(pair):
 f,k=pair
 if f.exists():return
 tmp=f.with_suffix('.part')
 sp.run(['curl','-fsSL','--retry','3','-o',tmp,'https://assets-v2.circle.so/'+k],check=True)
 assert tmp.open('rb').read(5)==b'%PDF-'
 tmp.rename(f)
 print(f,f.stat().st_size,flush=True)
if 'pdf' in sys.argv:
 with cf.ThreadPoolExecutor(4) as pool:list(pool.map(get,pdf))
