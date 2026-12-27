"""Score, foley and final mix. Everything is synthesized here except the voice lines in build/voice."""
import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from pathlib import Path
R=Path(__file__).parent;SR=48000;TL=json.load(open(R/'timeline.json'));N=int(TL['end']*SR);rng=np.random.default_rng(7);L=TL['lines']
bus={k:np.zeros((N+SR*6,2)) for k in('voice','music','sfx')}
def put(b,t,x,g=1,pan=0):
    i=int(t*SR);x=np.asarray(x)
    if x.ndim==1:x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
    j=min(len(bus[b]),i+len(x));bus[b][i:j]+=g*x[:j-i]
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,f,kind='low',o=2):return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x,axis=0)
def env(d,a,r):t=T(d);return np.minimum(1,t/a)*np.minimum(1,(d-t)/r)
noise=lambda d:rng.standard_normal(int(d*SR))
m2f=lambda m:440*2**((m-69)/12)
def ir(d,c=5000):x=np.stack([noise(d),noise(d)],1)*np.exp(-T(d)*6.9/d)[:,None];x=filt(x,c);return x/np.sqrt((x**2).sum(0))
HALL,ROOM=ir(3.2),ir(.5,3500)
wet=lambda x,I:np.stack([fftconvolve(x if x.ndim==1 else x[:,c],I[:,c]) for c in(0,1)],1)
def pad(ms,d,a=1.2,r=1.5,b=1400,vow=False):
    t=T(d);o=np.zeros((len(t),2))
    for m in ms:
        for k,dt in enumerate((-.12,-.05,.04,.11)):
            f=m2f(m+dt*(1+.2*np.sin(t[0])));ph=2*np.pi*(f*t+.004*f/5*np.sin(2*np.pi*(4.6+k*.3)*t+k));w=sum(np.sin(h*ph+k*h)/h for h in range(1,9));o[:,k%2]+=w
    o=filt(o,b)
    if vow:o=filt(o,[500,950],'band',1)*2.2+filt(o,[950,1350],'band',1)*1.2
    return o*env(d,a,r)[:,None]/len(ms)*.25
def drum(f=70,d=.5,n=.2):t=T(d);return np.sin(2*np.pi*(f*t+f*.09*(1-np.exp(-t*30))))*np.exp(-t*8)+n*filt(noise(d),1800)*np.exp(-t*40)
def reed(m,d,g0=0):  # duduk-ish lead
    t=T(d);f=m2f(m)*2**((g0*np.exp(-t*14))/12)*(1+.006*np.sin(2*np.pi*5.2*t)*np.minimum(1,t*2));ph=2*np.pi*np.cumsum(f)/SR
    x=sum(np.sin(h*ph)*w for h,w in((1,1),(2,.25),(3,.55),(4,.12),(5,.25),(7,.1)));return (x+.05*filt(noise(d),2500))*env(d,.07,.14)*.3
def bell(m,d=2):t=T(d);f=m2f(m);return sum(np.sin(2*np.pi*f*h*t)*w*np.exp(-t*r) for h,w,r in((1,1,3),(2.76,.4,5),(5.4,.2,9)))*.3
def rhodes(m,d):t=T(d);f=m2f(m);return np.sin(2*np.pi*f*t+1.1*np.exp(-t*4)*np.sin(2*np.pi*f*t)+.25*np.exp(-t*12)*np.sin(2*np.pi*f*14*t))*np.exp(-t*1.3)*env(d,.005,.08)*(1+.18*np.sin(2*np.pi*4.5*t))
# ---- voices
def fx(x,sr):return resample_poly(x,2,1) if sr==24000 else x
for l in json.load(open(R/'script.json')):
    x,sr=sf.read(R/f"build/voice/{l['id']}.wav");x=filt(fx(x,sr),70,'high');x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.13
    if l['mode']=='kjv':
        t=T(len(x)/SR)[:len(x)];n=len(x);k=np.arange(n);w=2400;ph=(k*(1-2**(-5/12)))/w%1  # an octave-shadow "voice of many waters"
        sh=lambda p:np.interp(k-p*w,k,x)
        low=sh(ph)*np.sin(np.pi*ph)**2+sh((ph+.5)%1)*np.sin(np.pi*((ph+.5)%1))**2
        y=x+.38*filt(low,1400);big=1.5 if l['id']=='h8' else 1
        put('voice',L[l['id']],y,.95);put('voice',L[l['id']]+.02,wet(y,HALL),.34*big)
    else: put('voice',L[l['id']],x,1.0,.12 if l['who']=='DUDE' else -.12);put('voice',L[l['id']],wet(x,ROOM),.09)
# ---- music
put('music',.2,pad([38,50,57,62],5,.8,1.6,900,True),.9);[put('music',.8+i*.16,wet(bell(m),HALL),.10,(i%3-1)*.5) for i,m in enumerate([74,81,86,90,93,98])]
def biblical(t0,t1,mel,g=1,dr=True):
    d=t1-t0;put('music',t0,pad([38,45,50],d,1,.8,700),1.1*g)
    if dr:
        for i in range(int(d/.6)):
            p=i%8
            if p in(0,3,6):put('music',t0+i*.6,drum(62),.32*g)
            if p in(2,4,7):put('music',t0+i*.6,drum(150,.22,.6),.13*g,.3)
    for dt,m,ln,g0 in mel:
        if t0+dt+ln<t1+.8:put('music',t0+dt,wet(reed(m,ln,g0),HALL),.26*g,-.2);put('music',t0+dt,reed(m,ln,g0),.13*g,-.2)
phr=[(.2,62,1.2,-2),(1.5,63,.4,0),(1.9,66,1.3,-1),(3.3,67,.5,0),(3.8,66,.4,0),(4.2,63,.5,0),(4.8,62,1.8,1),(7.2,69,1.2,-2),(8.4,70,.4,0),(8.8,69,.4,0),(9.2,67,.5,0),(9.8,66,1.6,1)]
biblical(4.6,15.7,phr,.7)
# telly chiptune
for i in range(9):
    f=m2f([72,76,79,84,79,76,74,77,81][i]);t=T(.15);put('sfx',15.7+i*.16,filt(np.sign(np.sin(2*np.pi*f*t))*env(.15,.004,.05),3000),.035,.2)
biblical(23.9,33.4,phr,.75,False);biblical(33.4,44.9,[(a+.2,b,c,d) for a,b,c,d in phr],.85)
def lofi(t0,t1,g=1,full=True):
    b=60/84;ch=[([50,57,60,64,65],38),([55,59,62,65,69],43),([48,55,59,62,64],36),([45,55,60,61,64],33)];i=0;t=t0;sw=.09
    while t<t1-.05:
        c,bs=ch[(i//4)%4];p=i%4
        if p==0:[put('music',t+k*.018,rhodes(m,min(b*3.6,t1-t+.3)),.075*g,(k-2)*.2) for k,m in enumerate(c)]
        if p==2:[put('music',t+b*.5+sw,rhodes(m+12,b),.035*g,.3) for m in c[2:4]]
        if full:
            if p in(0,2):put('music',t+(b*.5 if p==2 else 0),drum(52,.35,.1),.42*g)
            if p in(1,3):put('music',t,filt(noise(.2),[900,6500],'band')*np.exp(-T(.2)*24)+.4*np.sin(2*np.pi*190*T(.2))*np.exp(-T(.2)*30),.30*g)
            for h in(0,b/2+sw*.7):put('music',t+h,filt(noise(.06),7000,'high')*np.exp(-T(.06)*70),.09*g,.35)
            q=T(b*.9);f=m2f(bs+(7 if p==3 else 0));put('music',t,(np.sin(2*np.pi*f*q)+.25*np.sin(4*np.pi*f*q))*env(b*.9,.01,.1),.17*g)
            if p==3 and (i//4)%2:[put('music',t+k*b/3,rhodes(m,.8),.055*g,-.35) for k,m in enumerate((76,74,72))]
        t+=b;i+=1
    d=t1-t0;cr=filt(noise(d),[1200,5000],'band')*.012;pop=(rng.random(len(cr))>.99985)*rng.random(len(cr));put('music',t0,(cr+filt(pop,3500)*1.1)*env(d,.3,.3),.6*g)
lofi(49.6,62.5,1.0,False)
lofi(71.0,113.0,1.75)
# enchantment: riser, thunder, choir
d=2.4;t=T(d);put('sfx',62.6,filt(noise(d),[300,4000],'band')*(t/d)**2,.16);put('music',62.6,pad([50,57,62,66],2.6,2,.2,2500,True)*np.linspace(.2,1,int(2.6*SR))[:,None],1.6)
t=T(3.5);th=filt(noise(3.5),220)*np.exp(-t*1.4)*(1+.6*np.sin(2*np.pi*3*t))+.6*np.exp(-t*30)*noise(3.5)*.5;put('sfx',65.0,wet(th,HALL),.55);put('sfx',65,drum(38,1.6,.4),.8)
put('music',65,pad([50,57,62,66,69,74],5.4,.05,2.4,3200,True),2.0);put('music',65,pad([38,45,54],5.4,.05,2.4,900),1.0)
for i in range(34):put('sfx',65.1+i*.11,wet(bell([86,90,93,98,102,105][i*5%6],1),ROOM),.05*(1-i/40),np.sin(i*2.1)*.8)
for i,m in enumerate((74,78,81,86)):put('sfx',67.75+i*.09,bell(m,1.2),.16)
# holy ending
prog=[[38,50,57,62,66],[43,50,59,62,67],[45,52,57,61,69],[38,50,57,62,69]]
for i in range(9):
    t0=113.3+i*3.95;put('music',t0,pad(prog[i%4],5.2,1.3,1.3,1800,True),(1.05+.09*i)*.7);put('music',t0,pad(prog[i%4][:3],5.2,1.3,1.3,600),.5)
    if i>4:put('music',t0,drum(48,1.2,.2),.35)
for dt,m,ln in[(1,66,1.6),(2.8,69,1.8),(5,71,1.2),(6.3,69,2.2),(9,64,1.6),(11,66,2.4),(14.4,69,1.8),(16.4,74,2.6),(19.4,71,1.4),(21,69,2.6),(24.2,67,1.6),(26,66,2),(28.4,74,1.6),(30.2,78,3.4)]:put('music',113.6+dt,wet(reed(m,ln,-1),HALL),.17,.15)
lofi(148.8,166.4,1.4)
# ---- foley
def step(g,t):put('sfx',t,filt(noise(.12),900)*np.exp(-T(.12)*45),g)
for i in range(16):step(.5,5.2+i*.61);(i%2==0) and put('sfx',5.25+i*.61,filt(noise(.05),[700,2500],'band')*np.exp(-T(.05)*90),.35,-.2)
for t0,n,dt in((24.4,3,.5),(53.3,6,.52),(149,5,.45),(155.1,2,.42),(159.7,3,.45)):[step(.6,t0+i*dt) for i in range(n)]
for x in(20.4,20.75,21.1):put('sfx',x,wet(drum(120,.2,.9),ROOM),.5,-.4);put('sfx',x,drum(120,.2,.9),.6,-.4)
def creak(d):t=T(d);f=240+130*np.sin(t*7)+60*np.sin(t*23);return filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(np.sin(2*np.pi*38*t)>.2),[500,2600],'band')*env(d,.05,.2)
for x,g in((23.85,.13),(53.4,.07),(113.0,.05),(160.7,.07)):put('sfx',x,creak(.7),g,-.5)
for x in(24.35,54.1,161.4):put('sfx',x,drum(80,.3,.5),.6,-.5)
t=T(2.4);put('sfx',23.9,wet(filt(noise(2.4),[200,1600],'band')*np.exp(-t*1.6),HALL),.16)
d=4;t=T(d);w=filt(noise(d),[180,1500],'band')*env(d,.5,.9)*(1+.7*np.sin(2*np.pi*1.4*t));put('sfx',35.0,np.stack([w*(1+.8*np.sin(5*t)),w*(1-.8*np.sin(5*t))],1),.42)
for i in range(18):put('sfx',35.4+i*.16,filt(noise(.09),3000,'high')*np.exp(-T(.09)*40),.10,rng.uniform(-.9,.9))
put('sfx',38.35,drum(190,.15,1.2),.55,.15)
# record scratch
def scr(d,a,b):t=T(d);f=np.linspace(a,b,len(t));return filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.5+noise(d)*.6,[500,5000],'band')*env(d,.01,.03)
for x,dd,a,b in((49.05,.12,300,1500),(49.18,.10,1500,400),(49.29,.26,500,2600)):put('sfx',x,scr(dd,a,b),.32)
def pop():d=.07;t=T(d);return np.sin(2*np.pi*(rng.uniform(170,330)*t+1800*t*t))*env(d,.004,.03)
for a,b in((75.9,78.2),(87.8,89.6)):
    x=a
    while x<b:put('sfx',x,pop(),.26,-.2 if a<80 else .2);x+=rng.uniform(.035,.1)
    put('sfx',a-.25,filt(noise(.25),4000,'high')*env(.25,.01,.15),.10)
t=T(3);put('sfx',78.75,filt(noise(3),[500,3500],'band')*np.minimum(1,t*6)*np.exp(-t*1.1),.17)
for x in(83.4,84.1,84.8):put('sfx',x,filt(noise(.22),[400,1300],'band')*env(.22,.02,.15),.25)
def cough(g=1):
    d=.24;t=T(d);v=np.sign(np.sin(2*np.pi*np.cumsum(np.linspace(190,110,len(t)))/SR))*.35;x=(noise(d)*.9+v)*np.minimum(1,t/.006)*np.exp(-t*15)
    return filt(x,[450,1000],'band',1)*1.5+filt(x,[1300,2300],'band',1)
for i in range(7):put('sfx',90.05+i/2.6+.02*rng.random(),wet(cough(),ROOM)*.4,1,.15);put('sfx',90.05+i/2.6,cough(),.42-.03*i,.15)
for x in(93.3,93.6):t=T(.3);put('sfx',x,np.sin(2*np.pi*(1700*t-2100*t*t))*env(.3,.01,.1),.05);put('sfx',x+.55,bell(91,.7),.14)
t=T(1.6);put('sfx',105.8,np.sin(2*np.pi*(300*t+110*t*t)+3*np.sin(2*np.pi*6*t))*env(1.6,.2,.6),.055)
put('sfx',111.78,drum(58,.5,.9),1.0,-.2);put('sfx',111.8,filt(noise(.5),700)*np.exp(-T(.5)*9),.5)
put('sfx',105.6,filt(noise(.14),[900,3000],'band')*env(.14,.01,.08),.2)
def ui(t,ns):[put('sfx',t+i*.07,filt(np.sign(np.sin(2*np.pi*m2f(m)*T(.09)))*env(.09,.003,.04),4500),.05,-.5) for i,m in enumerate(ns)]
for x,n in((3.0,(72,79)),(25,(67,74)),(49.65,(79,84,88)),(80,(76,83)),(90.4,(60,55)),(106.6,(74,78,81)),(152.4,(74,79,83,86))):ui(x,n)
for x in(152.9,153.25,153.55,154.1):put('sfx',x,drum(110,.14,.5),.4)
# ---- duck music under speech, sum, limit
v=np.abs(bus['voice']).max(1);k=np.ones(SR//5)/(SR//5);e=fftconvolve(v,k,'same');duck=1/(1+7*np.clip(e,0,.14))
mx=bus['voice']*1.35+bus['music']*(duck[:,None])*.62+bus['sfx']*.62;mx=mx[:N];mx=np.tanh(mx*1.25)/1.1
mx[-SR:]*=np.linspace(1,0,SR)[:,None];mx*=.89/np.abs(mx).max();sf.write(R/'build/mix.wav',mx,SR,subtype='PCM_16')
rms=lambda b,a,z:20*np.log10(np.sqrt((b[int(a*SR):int(z*SR)]**2).mean())+1e-9)
for n,(a,z) in dict(title=(1,4),street=(7,14),room=(18,20),storm=(35,38),scratch=(49,49.6),enchant=(65,68),hit=(76,78),jam=(93,99),prophecy=(133,147),end=(162,165)).items():print(f'{n:9} {rms(mx,a,z):6.1f} dB   music {rms(bus["music"]*.62,a,z):6.1f}')
