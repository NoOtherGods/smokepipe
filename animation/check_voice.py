"""Transcribe the final mix at each line's slot and score it against the script."""
import json,sys,re,difflib,soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[1],device='cpu',compute_type='int8',cpu_threads=2);x,sr=sf.read('build/mix.wav');x=resample_poly(x.mean(1),1,3).astype('float32')
T=json.load(open('timeline.json'))['lines'];D=json.load(open('build/mouth.json'));n=lambda s:re.sub('[^a-z ]','',s.lower()).split()
for l in json.load(open('script.json')):
    a=T[l['id']];s=x[int((a-.25)*16000):int((a+D[l['id']]['dur']+.35)*16000)];o=' '.join(q.text for q in m.transcribe(s,beam_size=2,language='en')[0]).strip()
    print(f"{difflib.SequenceMatcher(None,n(l['text']),n(o)).ratio():.2f} {l['id']:4} {o}",flush=True)
