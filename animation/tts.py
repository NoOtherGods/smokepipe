"""Voice acting. usage: tts.py <models dir> <shard> <shards>"""
import sys,json,numpy as np,soundfile as sf,onnxruntime as rt
from kokoro_onnx.tokenizer import Tokenizer
from kokoro_onnx import Kokoro
from pathlib import Path
M=Path(sys.argv[1]); k,n=int(sys.argv[2]),int(sys.argv[3]); out=Path(__file__).parent/'build/voice'
npz=M/f'v{k}.npz'
np.savez(npz,**{p.stem:np.fromfile(p,np.float32).reshape(-1,1,256) for p in M.glob('*.bin')})
o=rt.SessionOptions(); o.intra_op_num_threads=1
K=Kokoro.from_session(rt.InferenceSession(str(M/'k.onnx'),o),str(npz))
v=K.voices
hosea=.5*v['bm_george']+.5*v['am_onyx']; dude=.65*v['am_puck']+.35*v['am_michael']
for i,l in enumerate(json.load(open(Path(__file__).parent/'script.json'))):
    if i%n!=k: continue
    h=l['who']=='HOSEA'; kjv=l['mode']=='kjv'
    a,sr=K.create(l.get('say',l['text']).replace('LORD','Lord'),voice=hosea if h else dude,speed=.84 if kjv else (.95 if h else 1.0),lang='en-gb' if kjv else 'en-us')
    sf.write(out/f"{l['id']}.wav",a,sr); print(l['id'],round(len(a)/sr,2),flush=True)
