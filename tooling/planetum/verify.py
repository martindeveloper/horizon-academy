from pathlib import Path
import os

os.chdir(Path(__file__).resolve().parents[2] / "planetum")
from pypdf import PdfReader
import json,subprocess,re
from datetime import timedelta
total=pages=words=count=0
intro="""# AK1 2026/27 · Sféra Planetum

[Materiály z přednášek](https://sfera.planetum.cz/c/ak1-materialy) · stav k 17. 12. 2026

Přepisy vznikly lokálně pomocí Whisper large-v3 (mlx-community/whisper-large-v3-mlx, FP16, čeština, Apple Metal). Časy označují začátky úseků dlouhých přibližně 22–30 sekund. Jména, číselné údaje a odborné výrazy ověřujte podle nahrávky nebo snímků. Soubor JSON obsahuje i časy konců úseků v sekundách a údaje o dekódování.

"""
sections=[]
for line in open('files'):
 folder,video,*pdf=line.split()
 d=Path(folder)
 title=folder.replace('-',' ').capitalize()
 lines=[f'## {title}',f'[YouTube](https://www.youtube.com/watch?v={video})']
 for f in pdf[::2]:
  n=len(PdfReader(d/f).pages)
  pages+=n
  lines.append(f'[{f}]({d}/{f})')
 if (d/'transcript.txt').exists():
  v,=[p for p in d.glob('lecture.*') if p.stem=='lecture']
  info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_type:format=duration','-of','json',v]))
  assert {'audio','video'} <= {s['codec_type'] for s in info['streams']}
  dur=float(info['format']['duration'])
  rows=json.loads((d/'transcript.json').read_text())
  assert rows[0]['start']==0 and abs(rows[-1]['end']-dur)<2
  assert all(r['end']>r['start'] and r['start']==(rows[i-1]['end'] if i else 0) for i,r in enumerate(rows))
  txt=(d/'transcript.txt').read_text()
  assert txt.strip() and (d/'transcript.srt').read_text().count(' --> ')==sum(bool(r['text']) for r in rows)
  wc=sum(len(r['text'].split()) for r in rows)
  flags=[i for i,r in enumerate(rows) if r['compression']>2.3 or re.search(r'(.{5,}?)\1{3,}',r['text'])]
  print(folder,round(dur),wc,'empty',sum(not r['text'] for r in rows),'check',flags)
  total+=dur
  words+=wc
  count+=1
  lines.extend([f'[Video ({timedelta(seconds=round(dur))})]({v})',f'[Přepis]({d}/transcript.txt)',f'[Titulky]({d}/transcript.srt)',f'[JSON]({d}/transcript.json)'])
 sections.append(lines[0]+'\n\n'+' · '.join(lines[1:]))
print(count,timedelta(seconds=round(total)),pages,words)
if count==11:
 titles=['Úvodní lekce','Vznik Sluneční soustavy','Slunce','Podzimní obloha','Merkur a Venuše','Země a optické vlastnosti atmosféry','Měsíc','Mars','Jupiter','Souhvězdí zimní oblohy a sférická astronomie','Povídání o Betlémské hvězdě']
 Path('README.md').write_text(intro+f'11 videí · {timedelta(seconds=round(total))} · 13 PDF · {pages} stran\n\n'+'\n\n'.join('## '+s.split()[1]+' '+t+'\n'+s.split('\n',1)[1] for s,t in zip(sections,titles))+'\n\n## 11 Úkazy roku 2027\n\nNa 6. 1. 2027 je vypsána lekce bez příloh a záznamu.\n')
