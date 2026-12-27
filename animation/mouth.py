"""Loudness + brightness of each voice line -> lip-sync curves (30 fps)."""
import json,numpy as np,soundfile as sf
from pathlib import Path
R=Path(__file__).parent;o={}
for l in json.load(open(R/'script.json')):
    a,sr=sf.read(R/f"build/voice/{l['id']}.wav");n=sr//30;f=len(a)//n;w=a[:f*n].reshape(f,n)
    e=np.sqrt((w**2).mean(1));e=np.clip(e/np.percentile(e,92),0,1.1)**.8
    s=np.abs(np.fft.rfft(w*np.hanning(n)));fr=np.fft.rfftfreq(n,1/sr);c=(s*fr).sum(1)/(s.sum(1)+1e-9);wd=np.clip((c-900)/1800,-1,1)
    e=np.where(c>4200,e*.3,e)
    sm=lambda x:np.convolve(np.pad(x,1,'edge'),[.2,.6,.2],'valid')
    o[l['id']]={'dur':round(len(a)/sr,3),'open':[round(float(x),2) for x in sm(e)],'wide':[round(float(x),2) for x in sm(wd)]}
json.dump(o,open(R/'build/mouth.json','w'))
