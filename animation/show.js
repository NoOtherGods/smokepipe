import {THREE,V,K,ss,mix,clamp,win,rnd,wob,G} from './util.js';
import {makeHosea,makeDude} from './char.js';
import {smokeJar,makeStaff,interior,exterior,drawTV,Smoke} from './world.js';
import {hud} from './hud.js';
export async function makeShow(canvas,data){
  const {timeline:TL,script,mouth}=data,PI=Math.PI;
  const gl=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});gl.setSize(854,480,false);gl.shadowMap.enabled=true;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.12;
  canvas.width=1920;canvas.height=1080;const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const small=document.createElement('canvas');small.width=240;small.height=135;const sg=small.getContext('2d',{willReadFrequently:true});
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,16/9,.05,200);
  const ext=exterior(),room=interior(),H=makeHosea(),D=makeDude(),staff=makeStaff(),jar=smokeJar(),smoke=new Smoke(2200);
  scene.add(ext,room,H.g,D.g,staff,jar,smoke.m);scene.fog=new THREE.Fog('#e8917a',25,95);
  const lines=script.map(l=>({...l,t:TL.lines[l.id],m:mouth[l.id],d:mouth[l.id].dur}));
  const talk=(who,t)=>{for(const l of lines)if(l.who===who&&t>=l.t&&t<l.t+l.d+.1){const f=(t-l.t)*30,i=Math.floor(f),k=f-i,A=l.m.open,B=l.m.wide;return{on:1,line:l,open:mix(A[i]||0,A[i+1]||0,k),wide:mix(B[i]||0,B[i+1]||0,k)}}return{on:0,open:0,wide:0}};
  const amt=(who,t)=>{let a=0;for(const l of lines)if(l.who===who)a=Math.max(a,win(t,l.t,l.t+l.d,.5));return a};
  const blink=(t,s)=>{const c=Math.floor(t/2.7+s),p=(t/2.7+s-c)*2.7,o=rnd(c*3+s*50)*2;return G(p-o-.2,.075)};
  // path walking with planted feet
  const path=(t,ks)=>{let p=[...ks[0][1]],dist=0,dir=null;for(let i=1;i<ks.length;i++){const a=ks[i-1],b=ks[i],k=clamp((t-a[0])/(b[0]-a[0])),dx=b[1][0]-a[1][0],dz=b[1][1]-a[1][1],L=Math.hypot(dx,dz);if(k>0){p=[a[1][0]+dx*k,a[1][1]+dz*k];dist+=L*k;if(k<1&&L>.05)dir=[dx,dz,L/(b[0]-a[0])]}}return{p,dist,dir}};
  const gait=(dist,a,S=.56)=>{const f=ph=>{ph=((ph%1)+1)%1;return ph<.5?[S/2-ph*2*S,0]:[-S/2+ss(0,1,ph*2-1)*S,Math.sin((ph*2-1)*PI)*.1]};const ph=dist/(2*S),l=f(ph),r=f(ph+.5);
    return{footL:[.1,.075+l[1]*a,l[0]*a],footR:[-.1,.075+r[1]*a,r[0]*a],fpL:a*(l[1]*3-(l[0]>.2?.25:0)),fpR:a*(r[1]*3-(r[0]>.2?.25:0)),hip:.925-a*.03+a*.018*Math.cos(ph*4*PI),twist:a*.12*Math.sin(ph*2*PI),side:a*.025*Math.sin(ph*2*PI),sway:ph*2*PI}};
  const W=(p,c)=>{const v=c.local(V(...p));return[v.x,v.y,v.z]};
  const HK=[[24.3,[-4.3,.6]],[25.9,[-2.75,.6]],[53.2,[-2.75,.6]],[54.5,[-1.95,-.55]],[55.4,[-1.7,-1.12]],[56.6,[-.75,-1.1]]];
  const HP=[[113.4,[-2.4,.6]],[150.9,[-2.4,.6]],[151.8,[-2.0,.5]],[155.0,[-2.0,.5]],[156.0,[-3.05,.6]],[159.6,[-3.05,.6]],[161,[-4.5,.6]]];
  const DK=[[148.9,[.35,-1.12]],[149.5,[-.95,-1.08]],[151.3,[-1.55,.33]]];
  const Hsit=t=>t>56.6&&t<113.4, turn=(a,b,k)=>{let d=((b-a+PI)%(2*PI)+2*PI)%(2*PI)-PI;return a+d*k};
  const KJV=t=>t<49.4||(t>62.7&&t<65.6)||(t>114&&t<148.4);
  const bob=t=>Math.sin(t*PI*2*84/60); // music tempo

  function hosea(t){
    const T=talk('HOSEA',t),k=KJV(t)?1:0,a=amt('HOSEA',t),p={hr:0,side:0,hipx:0,lean:0,open:T.open*(k?1:.85),wide:T.wide,lid:k?.1:.36,brow:0,browA:k?-.65:.15,smile:k?-.1:.55,sway:t*.4,puff:.3*Math.sin(t*1.7)};
    p.lid=Math.max(p.lid,blink(t,.3));p.hy=wob(t*.8,1)*.06*(1+a);p.hp=wob(t*.9,4)*.04+T.open*-.07;p.brow+=T.open*.6*a;
    let R=[-.3,1.02,.14],Lh=[.3,1.0,.12],stf=0;const g=(s,amp=.05)=>wob(t*2.2,s)*amp*a;
    if(t<15.6){const d=(t-4.6)*.92,G1=gait(d+3,1);Object.assign(p,G1,{x:-1,z:-6.5+d,yaw:0,y:.02,lean:.05});stf=1;const ph=G1.sway;R=[-.36,1.2,.3+.08*Math.sin(ph)];
      Lh=K(t,[[6,[.3,.95,.05]],[6.8,[.42,1.45,.42]],[9.2,[.42,1.5,.42]],[10,[.5,1.25,.35]],[12.4,[.4,1.5,.45]],[14.3,[.45,1.45,.4]],[15,[.3,.95,.1]]]);Lh=[Lh[0]+g(1),Lh[1]+g(2),Lh[2]];p.gripL=.1;p.hp=-.03+p.hp;return[p,R,Lh,stf]}
    if(Hsit(t)){
      const s=ss(56.9,57.9,t),fz=mix(0,.55,s);p.x=-.75;p.z=mix(-1.1,-1.68,s);p.hip=mix(.925,.6,s);p.yaw=ss(56.4,57,t)<1?turn(PI/2,0,ss(56.4,57,t)):0;p.footL=[.14,.075,fz];p.footR=[-.14,.075,fz+.02];p.lean=.35*Math.sin(s*PI)-.1*s;p.lid=Math.max(p.lid,t>79?.5:.3);p.red=t>79;
      R=mix(R,[-.17,.74,.42],s);Lh=mix(Lh,[.17,.74,.42],s);p.gripL=p.gripR=.3;p.splay=.3;
      R=[R[0]+g(1,.07),R[1]+Math.max(0,g(2,.16))+.1*a,R[2]+g(3,.05)];
      p.hy+=K(t,[[57.8,0],[58.2,.6],[59.8,.6],[60.4,.35],[62.4,.35],[62.8,.15],[69,.15],[69.6,.6],[70.6,.5],[71.4,0],[82,0],[82.6,.45],[86,.45],[86.6,.5],[92.6,.5],[92.8,0],[99.4,0],[100.2,.35],[102.6,.4],[103.3,-.05],[105,-.1],[107,-.1],[108.6,.0],[109.2,.6],[111,.4],[112,.2]]);
      const cast=win(t,62.9,69.2,.8);if(cast>0){R=mix(R,[-.3,1.62,.32],cast);Lh=mix(Lh,[.3,1.5,.42],cast);p.gripL=p.gripR=mix(.3,0,cast);p.lean+=-.08*cast;p.hp-=.16*cast;p.browA=mix(p.browA,-.9,cast);p.lid=mix(p.lid,0,cast);p.smile=mix(p.smile,-.1,cast);p.open=Math.max(p.open,.5*win(t,65,66.4,.3))}
      if(t>71.6&&t<75.2){const n=win(t,72,73.6,.4);p.hp+=.2*n;p.lid=mix(p.lid,1,win(t,72.2,75,.3));p.smile=.9;p.brow=.8*n}
      const hit=win(t,75.8,78.3,.35);p.open=Math.max(p.open,.16*hit);p.lid=mix(p.lid,.85,hit);p.puff+=2.2*ss(76,78.2,t)*(1-ss(78.7,81.6,t));p.hp-=.34*win(t,78.6,81.8,.5);p.open=Math.max(p.open,.42*win(t,78.7,81.6,.2));p.brow+=.9*hit;
      if(t>86.2&&t<87.8){p.smile=.9}
      const co=win(t,90,92.7,.3);p.smile=Math.max(p.smile,co);p.open=Math.max(p.open,co*.4*Math.abs(Math.sin(t*13)));
      const jam=win(t,92.8,99.4,.01);if(jam){const b=bob(t);p.hp=.12+.13*b;p.hy=.1*Math.sin(t*2.2);p.side=.09*Math.sin(t*PI*84/60);p.hipx=.02*Math.sin(t*PI*84/60);p.lean+=.03*b;p.shades=ss(93.3,93.9,t);p.smile=.8;const w=Math.sin(t*PI*84/60);R=[-.38,1.2+.12*w,.36];Lh=[.38,1.2-.12*w,.36];p.gripL=p.gripR=.15}
      if(t>=99.4&&t<113.4){const e=Math.max(0,1-ss(105.6,106.2,t));const m=[-.17,1.17+.03*Math.sin(t*2),.34];R=mix(R,m,e);p.gripR=.5*e+.2;p.chew=1;if(t>105.5&&t<107.3)p.open=.12+.1*Math.sin(t*14);p.brow=.8*win(t,102.6,104.6,.3);Lh=mix(Lh,[.3,1.15+g(5,.1),.35],win(t,101.8,105.4,.5));
        const f=ss(105.7,107.6,t)*(1-ss(111.45,111.8,t)**2);p.y=f*(.42+.03*Math.sin(t*2.4));p.footL=mix(p.footL,[-.12,.46,.3],f);p.footR=mix(p.footR,[.12,.43,.34],f);p.knee=[1.2*f,1-.5*f,1-.5*f];const m2=Math.max(0,f);R=mix(R,[-.3,.78,.34],m2*(1-a));Lh=mix(Lh,[.3,.78,.34],m2*(1-a));
        const th=win(t,111.7,112.4,.15);p.brow+=th;p.lid=mix(p.lid,0,th);p.hp+=.2*th;if(t>109.1&&t<110)p.hp+=.35*win(t,109.15,109.8,.3)}
      return[p,R,Lh,0]}
    const w=path(t,t<113?HK:HP),mv=w.dir?1:0;Object.assign(p,gait(w.dist,1));const sp=dt=>path(t+dt,t<113?HK:HP).dir?1:0;let am=0;for(let i=-4;i<=4;i++)am+=sp(i*.05)/9;const G2=gait(w.dist,am);Object.assign(p,G2,{x:w.p[0],z:w.p[1]});if(!am)p.side+=.02*Math.sin(t*.9);
    const face=t<113?1.95:(t>150.7&&t<155.2?1.95:t>=155.2?1.62:1.9);let yaw=face;if(w.dir)yaw=Math.atan2(w.dir[0],w.dir[1]);
    // smooth heading
    let sx=0,sz=0;for(let i=-6;i<=6;i++){const q=path(t+i*.05,t<113?HK:HP),y=q.dir?Math.atan2(q.dir[0],q.dir[1]):(t<113?1.95:t+i*.05<151?1.9:t+i*.05<155.2?1.9:1.62);sx+=Math.sin(y);sz+=Math.cos(y)}yaw=Math.atan2(sx,sz);p.yaw=yaw;
    if(t<53.2){stf=1;R=[-.36,1.22,.3];Lh=[.27,.98,.12];
      const u=win(t,26,30.4,.6);Lh=mix(Lh,[.34,1.75,.3],u);p.gripL=mix(.35,.1,u);
      const u3=win(t,33.4,38.5,.6);Lh=mix(Lh,[.62,1.5+.05*Math.sin(t*9)*u3,.12],u3);R=mix(R,[-.55,1.5,.15],u3);
      const u4=win(t,40.9,44.6,.4);Lh=mix(Lh,[.12,1.42,.55],u4);if(u4>.5){p.pt=1}
      Lh=[Lh[0]+g(1),Lh[1]+g(2,.07),Lh[2]+g(3)];
      if(t>45&&t<49.4){p.lid=.02;p.browA=-.4;p.hy=0;p.hp=0;p.ex=K(t,[[46.4,0],[46.6,.35],[48.3,.35],[48.4,0]])*.8;p.ey=K(t,[[46.4,0],[46.6,-.2],[48.3,-.2],[48.4,0]]);p.brow=ss(48.5,49.2,t)*1.0}
      if(t>=49.4){const r=ss(49.4,49.8,t);p.brow=.9*win(t,49.4,50.6,.3);p.lean=-.03*r;p.hipx=.04*r;p.side=-.05*r;p.hr=.09*r;Lh=mix(Lh,[.26,1.12+Math.abs(g(4,.2)),.4],a);p.smile=.8}
      return[p,R,Lh,stf]}
    if(t<57){const a2=1;R=[-.24,.92+g(2,.1),.16-.16*am*Math.sin(p.sway)];Lh=[.26,.95+.22*a+g(1,.1),.18+.16*am*Math.sin(p.sway)+.15*a];p.hy+=.3;p.hp+=.12*win(t,55.8,57.2,.4);return[p,R,Lh,0]}
    // the closing prophecy
    stf=t<150.6?1:0;R=[-.36,1.22,.3];Lh=[.27,.98,.12];
    if(t<150.6){const b=(x,y,v)=>{const u=win(t,x,y,.8);Lh=mix(Lh,v,u);p.gripL=mix(p.gripL??.3,.08,u)};b(114.8,121.3,[.3,1.45,.48]);b(122,124.6,[.55,1.3,.35]);b(124.8,126.9,[-.05,1.25,.5]);b(127.5,132.6,[.2,1.72,.36]);b(133.2,140.7,[.62,1.42,.3]);b(141.3,148.2,[.34,1.82,.22]);R=mix(R,[-.6,1.45,.25],win(t,133.2,140.7,.8));R=mix(R,[-.4,1.75,.22],win(t,141.3,148.2,.8));p.hp-=.13*win(t,141.3,148,.8);Lh=[Lh[0]+g(1),Lh[1]+g(2,.07),Lh[2]+g(3)];p.browA=mix(-.35,.35,ss(132,134,t));p.lid=.15+blink(t,.3);p.smile=t>133?.2:0;if(t>148.4)p.smile=.6}
    const hug=win(t,151.7,155,.7);if(hug){R=mix(R,[-.2,1.2,.47],hug);Lh=mix(Lh,[.2,1.36,.47],hug);p.lid=mix(p.lid,1,hug);p.smile=.8;p.hipx=-.05*hug;p.hy=mix(p.hy,.3,hug);p.lean=.07*hug;p.side=.03*Math.sin(t*2.5)*hug;R[1]+=.05*Math.max(0,Math.sin(t*11))*win(t,153,154.7,.2)}
    if(t>155.4){const u=win(t,157.2,159.7,.35);p.shades=ss(156.4,156.9,t);p.smile=.9;R=mix(R,[-.17,1.3+.05*Math.sin(t*12)*u,.46],u);Lh=mix(Lh,[.17,1.3+.05*Math.sin(t*12+1)*u,.46],u);p.guns=u;p.hipx=.04*u;p.hr=.1*u}
    return[p,R,Lh,stf];
  }
  function dude(t){
    const T=talk('DUDE',t),a=amt('DUDE',t),p={hy:0,hr:0,side:0,hipx:0,open:T.open,wide:T.wide,lid:t>89.5?.42:.22,smile:.3,brow:0,browA:.1,puff:.3*Math.sin(t*1.5+1)};const g=(s,m=.05)=>wob(t*2.4,s)*m*a;
    p.lid=Math.max(p.lid,blink(t,.8));p.red=t>89.5;p.hp=wob(t,2)*.04-T.open*.06;p.brow=T.open*.7*a;
    let R=[-.13,.79,.4],Lh=[.13,.79,.4];
    if(t<148.6){Object.assign(p,{x:.35,z:-1.7,yaw:0,hip:.6,lean:-.12,footL:[.16,.075,.52],footR:[-.16,.075,.5],splay:.25});
      if(t<17){p.lean=.16;p.hy=.04*Math.sin(t*3);p.hipx=.02*Math.sin(t*4);R=[-.065,.84,.4+.01*Math.sin(t*20)];Lh=[.065,.84,.4];p.gripL=p.gripR=.6}
      p.hy+=K(t,[[17.2,0],[20.5,0],[20.8,-1.0],[52,-1.0],[56,-.85],[58,-.6],[62.5,-.55],[63.2,-.3],[68.8,-.3],[69.2,-.15],[70.4,-.5],[86,-.5],[87.3,0],[92.7,0],[99.3,0],[99.5,-.6],[112,-.6],[113.4,-.95],[148,-.95]]);p.twist=p.hy*.18;p.hy*=.85;
      if(t>=17&&t<20.4){p.hp+=.16;p.smile=-.55;p.browA=.75}
      if(t>20.5&&t<24)p.brow=.6;
      const sc=win(t,24.3,45,.5);p.brow=Math.max(p.brow,.8*sc);p.lid=mix(p.lid,.03,sc*.9);p.browA=mix(p.browA,.55,sc);p.smile=mix(p.smile,-.35,sc);p.lean-=.08*win(t,24,31,.4)+.1*win(t,40.9,44.6,.4);
      p.hy+=win(t,31,32.6,.4)*.1;p.hr=-.12*win(t,31,33,.4);
      const wd=win(t,35.2,38.4,.4);if(wd){R=mix(R,[-.2,1.45,.3],wd);Lh=mix(Lh,[.16,1.5,.28],wd);p.lean-=.12*wd;p.open=Math.max(p.open,.7*wd)}
      if(t>45&&t<50){p.smile=.5;p.browA=.5}
      const aw=win(t,63.6,70.6,.6);p.open=Math.max(p.open,(t<69.1?.75:0)*aw);p.brow=Math.max(p.brow,1.1*aw);p.lid=mix(p.lid,0,aw);p.hp-=.1*win(t,64,69,.6);if(aw){R=mix(R,[-.3,1.12,.3],aw);Lh=mix(Lh,[.3,1.12,.3],aw);p.gripL=p.gripR=.1}
      if(t>71)p.smile=.6;
      const hit=win(t,87.7,89.7,.3);p.open=Math.max(p.open,.16*hit);p.brow+=.6*hit;p.puff+=1.6*ss(88,89.6,t)*(1-ss(90,91,t));
      const co=win(t,90,92.6,.15);if(co){const j=Math.max(0,Math.sin((t-90)*PI*2*2.6))**2;p.lean+=.22*co+.16*j*co;p.hp+=.22*j*co;p.open=Math.max(p.open,.3+.6*j);p.lid=mix(p.lid,1,.6+.4*j);p.browA=.9;R=mix(R,[-.04,1.02,.24],co);p.gripR=.95;p.smile=-.2}
      if(t>=92.8&&t<99.4){const b=bob(t);p.hp=.12+.13*b;p.side=.09*Math.sin(t*PI*84/60);p.hipx=.02*Math.sin(t*PI*84/60);p.shades=ss(93.6,94.2,t);p.smile=.95;const w=Math.sin(t*PI*84/60+PI);R=[-.36,1.16+.12*w,.36];Lh=[.36,1.16-.12*w,.36];p.gripL=p.gripR=.8;p.red=1}
      const fl=win(t,106.4,112.4,.6);p.hp-=.32*fl;p.brow=Math.max(p.brow,fl);p.lid=mix(p.lid,.15,fl);if(t>111.7&&t<113)p.open=Math.max(p.open,.3);
      if(t>114){p.hp-=.05;p.lid=.16+blink(t,.8);p.smile=ss(130,136,t)*.5;p.browA=.5;p.brow=.3+.4*ss(133,135,t);p.lean=mix(-.12,.12,ss(116,122,t))}
      R=[R[0]+g(1),R[1]+Math.max(0,g(2,.2)),R[2]+g(3)];Lh=[Lh[0]+g(4),Lh[1]+Math.max(0,g(5,.2)),Lh[2]+g(6)];
      return[p,R,Lh]}
    const up=ss(148.6,149.1,t),w=path(t,DK);let am=0;for(let i=-3;i<=3;i++)am+=(path(t+i*.05,DK).dir?1:0)/7;const G3=gait(w.dist,am);Object.assign(p,G3,{x:w.p[0],z:w.p[1]-(1-up)*.58,hip:mix(.6,G3.hip,up)});if(up<1){p.footL=[.13,.075,.55*(1-up)];p.footR=[-.13,.075,.55*(1-up)];p.lean=.3*Math.sin(up*PI)}
    let sx=0,sz=0;for(let i=-6;i<=6;i++){const q=path(t+i*.05,DK),y=q.dir?Math.atan2(q.dir[0],q.dir[1]):(t+i*.05<149?0:-1.25);sx+=Math.sin(y);sz+=Math.cos(y)}p.yaw=Math.atan2(sx,sz);p.smile=.7;p.browA=.7;p.lid=.25+blink(t,.8);
    R=[-.27,.95,.1+.14*am*Math.sin(p.sway)];Lh=[.27,.95,.1-.14*am*Math.sin(p.sway)];
    const hug=win(t,151.6,155,.7);R=mix(R,[-.2,1.4,.46],hug);Lh=mix(Lh,[.2,1.16,.46],hug);p.hipx-=0;p.hipx=-.05*hug;p.lid=mix(p.lid,1,hug);p.hy=.3*hug;p.lean=(p.lean||0)+.07*hug;p.side=.03*Math.sin(t*2.5+PI)*hug;
    const wv=win(t,156.6,161,.5);R=mix(R,[-.42,1.6,.22],wv);if(wv){R[0]+=.09*Math.sin(t*8)*wv;p.gripR=.05;p.wave=wv}
    return[p,R,Lh];
  }
  const JH=[-.75,.8,-1.32],JD=[.35,.8,-1.33],JT=[-.2,.446,-.5];
  const jarPos=t=>t<17?[.1,.446,-.7]:t>=92.8?JT:K(t,[[17,[.35,1.06,-1.3]],[19.7,[.35,1.06,-1.3]],[20.4,JD],[45,JD],[45.9,[.06,.98,-1.22]],[59.4,[.06,.98,-1.22]],[60.2,JD],[63.2,JD],[64.6,[-.2,1.1,-.5]],[69.4,[-.2,1.1,-.5]],[70.9,JH],[71.6,JH],[72.2,[-.75,.99,-1.38]],[74.6,[-.75,.99,-1.38]],[75.2,JH],[86.3,JH],[86.8,[-.2,.98,-1.25]],[87.3,JD]]);
  const shots=[ // t, tv visible?, fn -> [pos, look, fov, roll]
    [0,0,t=>[[0,2,5],[0,1,0],40]],
    [4.6,0,(t,u,h)=>[[-2.6+u*.25,1.0+u*.04,14.2-u*.5],[-3.0+u*.2,1.75,2],46]],
    [8.6,0,(t,u,h)=>[[h.x+.75,1.0+u*.05,h.z+2.5],[h.x,1.32,h.z],38]],
    [12.2,0,(t,u,h)=>[[h.x-1.5+u*.2,1.5,h.z+1.35],[h.x,1.52,h.z],40]],
    [15.6,1,(t,u)=>[[-.35+u*.1,1.62,-2.75],[.0,.95,2.4],52]],
    [17,1,(t,u)=>[[.62-u*.02,1.3,-.25-u*.05],[.36,1.2,-1.7],40]],
    [20.2,1,(t,u)=>{const k=[20.4,20.75,21.1].reduce((s,x)=>s+(t>x?Math.exp(-(t-x)*14):0),0);return[[-1.0,1.45+k*.03*Math.sin(t*90),.95],[-3.5,1.15,.6],46]}],
    [22,1,(t,u)=>[[-.1,1.3,-.35],[.33,1.22,-1.7],40]],
    [23.7,1,(t,u)=>[[-.2-u*.22,.62+u*.06,1.05],[-3,1.18,.55],44]],
    [28.2,1,(t,u)=>[[-1.62-u*.03,1.5,.42],[-2.75,1.62,.6],34]],
    [30.7,1,(t,u)=>[[-.35,1.3,-.35],[.33,1.24,-1.7],36]],
    [33.3,1,(t,u)=>[[-1.0,1.05,.55],[-2.75,1.45,.6],46,.06]],
    [35.4,0,(t,u)=>[[.5+wob(t*9,1)*.03,1.75+wob(t*9,2)*.03,3.6],[-.75,1.0,-.7],46,-.05+wob(t*5)*.02]],
    [38.5,1,(t,u)=>[[.05,1.35,-.2],[.35,1.3,-1.7],38]],
    [40.7,1,(t,u)=>[[-1.0,1.3,.35],[-2.75,1.6,.6],K(t,[[41,40],[41.35,24],[44.6,21]]),.05]],
    [44.7,1,(t,u)=>[[-1.45,1.45,-.3],[.2,1.12,-1.55],36]],
    [47.9,1,(t,u)=>[[-1.5,1.6,.3],[-2.75,1.66,.6],27-u*5]],
    [49.4,1,(t,u)=>[[-1.15,1.42,.35],[-2.75,1.4,.6],38]],
    [53.1,0,(t,u,h)=>[[-.9+u*.5,1.5,3.1],[mix(-2.2,-.35,ss(53.2,57,t)),1.0,-.8],42]],
    [58,1,(t,u)=>[[-.2,1.3,1.05],[-.2,1.0,-1.7],46]],
    [59.9,1,(t,u)=>[[-.35,1.25,-.1],[-.72,1.18,-1.7],42]],
    [62.6,0,(t,u)=>[[-.2,.72,1.5-u*.2],[-.2,1.22,-1.5],48]],
    [65,0,(t,u)=>{const a=-.5+u*1.0,s=Math.exp(-(t-65)*1.2)*.05;return[[-.2+Math.sin(a)*3.0+wob(t*20)*s,1.45+wob(t*20,3)*s,-.6+Math.cos(a)*3.0],[-.2,1.15,-.9],48,wob(t*18)*s]}],
    [69,1,(t,u)=>[[.15,1.25,-.45],[.35,1.27,-1.7],34]],
    [70.5,1,(t,u)=>[[-.45,1.2,-.15-u*.12],[-.75,1.16,-1.7],38]],
    [75.3,1,(t,u)=>[[-1.45+u*.1,1.35,-.6],[-.75,1.24,-1.55],38]],
    [78.5,1,(t,u)=>[[.55-u*.1,1.35,.55],[-.35,1.25,-1.6],44]],
    [82,1,(t,u)=>[[-.2,1.32,-.45],[-.74,1.3,-1.7],36]],
    [86.2,1,(t,u)=>[[-.2+u*.2,1.25,.75],[-.15,1.05,-1.7],42]],
    [90,1,(t,u)=>[[.55,1.28,-.3],[.35,1.2,-1.6],40,wob(t*8)*.015]],
    [92.8,0,(t,u)=>[[-.2+Math.sin(t*.7)*.5,1.2+.02*bob(t),1.75-u*.35],[-.2,1.2,-1.6],46,Math.sin(t*PI*84/60)*.05]],
    [99.4,1,(t,u)=>[[-.62,1.32,-.4-u*.1],[-.78,1.27,-1.7],40]],
    [105.5,0,(t,u)=>[[.2,1.2,1.35],[-.2,1.25,-1.7],46]],
    [108.7,0,(t,u)=>[[-1.5,.95,.7],[-.45,1.35,-1.7],44,-.05]],
    [113,1,(t,u)=>[[-.3-u*.35,.85+u*.15,1.0],[-2.8,1.3,.55],44]],
    [121.7,1,(t,u)=>[[-1.15-u*.12,1.5,.4],[-2.4,1.56,.6],38]],
    [127.2,1,(t,u)=>[[-3.25,1.72,.72],[-.35,1.15,-1.45],38-u*2]],
    [130.3,1,(t,u)=>[[-.45,1.3,-.55],[.33,1.24,-1.7],32]],
    [132.9,1,(t,u)=>[[-.55-u*.3,1.25,.75],[-2.4,1.45,.58],44]],
    [141,1,(t,u)=>[[-.55+u*.25,.45,.95],[-2.5,1.5,.58],46]],
    [148.4,1,(t,u)=>[[-1.55,1.5,1.35],[mix(.2,-1.1,ss(148.9,150.2,t)),1.3,-1.2],36]],
    [150.6,1,(t,u)=>[[-1.55-u*.15,1.42,2.35],[-1.78,1.3,.4],40]],
    [156,1,(t,u)=>[[-.95-u*.1,1.52,1.55],[-2.75,1.36,.4],38]],
    [161.6,1,(t,u)=>[[-.2+Math.sin(u*.8-.4)*.95,.85,-.5+Math.cos(u*.8-.4)*.95],[-.2,.62,-.5],38]]];
  const C=new THREE.Color(),mw=V();
  function puffs(t0,t1,rate,life,origin,vel,o,t){ // stream of smoke
    const n=Math.floor((t1-t0)*rate);for(let i=0;i<n;i++){const b=t0+i/rate,a=t-b;if(a<0||a>life)continue;const q=a/life,r=k=>rnd(i*7.3+k+t0)-.5,e=(1-Math.exp(-a*2.2))/2.2;
      const f=(1-q)**1.4*ss(0,.12,a);smoke.add(origin.x+(vel.x+r(1)*o.sp)*e+wob(a+i,1)*.05*a,origin.y+(vel.y+r(2)*o.sp)*e+(o.up||.05)*a,origin.z+(vel.z+r(3)*o.sp)*e+wob(a+i,2)*.05*a,o.s0+o.s1*Math.sqrt(q),o.c[0],o.c[1],o.c[2],f*o.a)}
  }
  function frame(t){
    const out=t<15.6;let i=shots.length-1;while(shots[i][0]>t)i--;const sh=shots[i],u=(t-sh[0])/((shots[i+1]?.[0]??TL.end)-sh[0]);
    ext.visible=out;room.visible=!out;jar.visible=!out;D.g.visible=!out;scene.fog.near=out?20:60;scene.fog.far=out?95:200;scene.background=C.set(out?'#e8917a':'#120c1c');
    if(t<4.6){ctx.fillStyle='#000';ctx.fillRect(0,0,1920,1080);hud(ctx,t,lines,KJV);return}
    room.tvg.visible=!!sh[1];
    // -- characters
    let [hp,hR,hL,stf]=hosea(t);hp.handR=hR;hp.handL=hL;
    if(hp.pt){hp.gripL=.9}
    H.g.visible=out||(t>23.7&&t<161.2);D.g.visible=!out&&t<161.6;
    const fin=(c,p,L)=>{const f=c.hand[L?1:0].fingers[L?0:3];f[0].rotation.x=.05;f[1].rotation.x=.05};
    let jp=jarPos(t),yawJ=0,pit=0;
    const hold=(c,p,wR,wL)=>{c.g.position.set(p.x,p.y||0,p.z);c.g.rotation.set(0,p.yaw,0);c.g.updateMatrixWorld(true);const y=jp[1]+.07;
      if(wR){p.handR=mix(p.handR,W([jp[0]-.088,y,jp[2]-.03],c),wR);p.gripR=mix(p.gripR??.35,.42,wR);if(wR>.6)p.rotR={dir:[.25,.35,1],palm:[1,0,-.1]}}
      if(wL){p.handL=mix(p.handL,W([jp[0]+.088,y,jp[2]-.03],c),wL);p.gripL=mix(p.gripL??.35,.42,wL);if(wL>.6)p.rotL={dir:[-.25,.35,1],palm:[-1,0,-.1]}}};
    const toMouth=(c,p,k)=>{if(k<=0)return;c.pose(p);const m=c.mouthW();pit=-.12*k;const tp=jar.tip.clone().applyAxisAngle(V(1,0,0),pit);jp=mix(jp,[m.x-tp.x,m.y-tp.y,m.z-tp.z+.006],k)};
    toMouth(H,hp,win(t,75.75,78.4,.5));
    if(t>69.9&&t<86.9)hold(H,hp,ss(70.2,70.8,t)*(1-ss(86.75,87,t)),ss(70.2,70.8,t)*(1-ss(86.2,86.5,t)));
    let [dp,dR,dL]=dude(t);dp.handR=dR;dp.handL=dL;toMouth(D,dp,win(t,87.6,89.8,.5));
    if(t>=17&&t<63.4)hold(D,dp,1-ss(63,63.4,t)-win(t,35.2,38.4,.4),1-win(t,45.2,59.6,.4)*.0-ss(63,63.4,t)-win(t,35.2,38.4,.4)-win(t,45.4,59.6,.5)*.98);
    if(t>86.4&&t<92.8)hold(D,dp,ss(86.6,86.9,t)*(1-ss(89.8,90,t)),ss(86.8,87.2,t));
    if(dp.wave>.5)dp.rotR={dir:[.25*Math.sin(t*8),1,.1],palm:[0,0,1]};
    if(hp.guns>.5){hp.rotR={dir:[0,.15,1],palm:[1,0,0]};hp.rotL={dir:[0,.15,1],palm:[-1,0,0]};hp.gripL=hp.gripR=.95}
    if(hp.pt){hp.rotL={dir:[0,.1,1],palm:[-.4,-1,0]}}
    const praise=t>141.3&&t<148.4||t>63.3&&t<69;if(praise){hp.rotL={dir:[.15,1,.1],palm:[-.2,0,1]};if(!stf)hp.rotR={dir:[-.15,1,.1],palm:[.2,0,1]}}
    if(stf)hp.gripR=.8;if(t>99.4&&t<106)hp.rotR={dir:[.5,.5,.4],palm:[.2,-.3,-1]};
    if(H.g.visible)H.pose(hp);if(D.g.visible)D.pose(dp);
    if(hp.pt)fin(H,hp,1);if(hp.guns>.5){fin(H,hp,1);fin(H,hp,0)}
    // -- props
    staff.visible=H.g.visible||(t>53&&t<113);
    if(stf){H.g.updateMatrixWorld(true);const w=H.g.localToWorld(V(...hp.handR)),fw=V(0,0,1).applyAxisAngle(V(0,1,0),hp.yaw);const lift=out?Math.max(0,Math.sin(hp.sway))*.08:0;const lng=t>133&&t<148.4||t>33.4&&t<38.6;staff.position.set(w.x+fw.x*.05,Math.max(0,w.y-1.27+lift),w.z+fw.z*.05);staff.rotation.set(out?-.1*Math.cos(hp.sway):0,hp.yaw+PI/2,lng?.05:0)}
    else{staff.position.set(-3.22,0,-.55);staff.rotation.set(0,PI/2,0);staff.rotation.z=.07}
    const ench=ss(65,66.5,t),bl=win(t,63.6,69.6,1.2);
    jar.position.set(...jp);jar.position.y+=t>64&&t<69.6?.03*Math.sin(t*4)*bl:0;jar.rotation.set(pit,t>63.2&&t<70.8?ss(63.2,70.8,t)*PI*8:t>161.6?t*.6:0,0);
    jar.level(t<65?.06:mix(.06,.95,ss(65,67,t)));const pul=.5+.5*Math.sin(t*3);jar.sheen.material.opacity=ench*(.09+.1*pul)+bl*.3;jar.sheen.material.color.setHSL(.76+.06*Math.sin(t*1.7),1,.6);
    const lit=win(t,75.8,78.3,.2)+win(t,87.7,89.7,.2);jar.ember.scale.setScalar(.75+.5*lit);jar.ember.material.color.setRGB(.7+lit*1.5,.16+lit*.6,.04);jar.liquid.material.emissiveIntensity=.35+ench*.7;
    if(!out){
      drawTV(t<17?t:t*.25,room.tv);
      room.door.rotation.y=t<113?2.35*(ss(23.85,24.4,t)-ss(53.4,54.1,t))+(.02*[20.4,20.75,21.1].reduce((s,x)=>s+(t>x?Math.exp(-(t-x)*16)*Math.sin((t-x)*60):0),0)):2.35*(ss(113,113.8,t)-ss(160.7,161.4,t));
      const holy=t<100?ss(23.8,24.6,t)*(1-ss(49.35,49.45,t)*.6)*(1-ss(53.4,54,t)):ss(113,114.6,t)*(1-.35*ss(148.5,150,t))*(1-ss(160.7,161.4,t));
      const chill=ss(70.6,72,t)*(1-ss(112.6,114,t)),dim=win(t,62.7,69.6,.8);
      room.dl.intensity=holy*13;room.rays.forEach((r,k)=>{r.material.opacity=holy*(.16+.07*Math.sin(t*1.3+k*2))});
      room.key.intensity=38*(1-.55*chill)*(1-.75*dim)*(1-.35*holy);room.hemi.intensity=1.25*(1-.25*chill)*(1-.5*dim)*(1-.2*holy);
      room.hemi.color.set('#a99ad0').lerp(C.setHSL((.78+.1*Math.sin(t*.5))%1,.65,.62),chill);room.lamp.intensity=7*(1-.4*dim);room.tvl.intensity=(3+Math.sin(t*9)*.5)*(1+chill);room.tvl.color.setHSL(chill?(.6+.25*Math.sin(t*.6)):.6,.8,.65);
      const fl=t>65?Math.exp(-(t-65)*2.2)+.7*win(t,65.9,66,.06):0;room.mag.intensity=bl*9+fl*40+chill*2.2;room.mag.color.setHSL(.78+.05*Math.sin(t*5),.9,.65);
      room.ring.visible=bl>.01;room.ring.material.opacity=bl;room.ring.rotation.z=t*.9;room.ring.scale.setScalar(.4+.6*ss(63.4,64.8,t));room.ring.position.y=.47+.01*Math.sin(t*5);room.beam.material.opacity=bl*.15*(.8+.2*Math.sin(t*20));
      // whirlwind
      const wd=win(t,35.2,38.5,.7);room.papers.forEach((p,k)=>{p.visible=t>35&&t<45;const a=t*(3.6+rnd(k)*1.6)+k*2.4,r=(.7+rnd(k+9)*1.5),y=.3+rnd(k+4)*1.7+.2*Math.sin(t*3+k);const land=ss(38.0,39.2,t),aa=38.2*(3.6+rnd(k)*1.6)+k*2.4;
        p.position.set(-.2+Math.cos(mix(a,aa,land))*r,mix(mix(-.6,y,ss(35,35.8,t)),.02+k*.0008,land),-.2+Math.sin(mix(a,aa,land))*r*.95);p.rotation.set(mix(a*1.7,PI/2,land),a*(1-land),k)});
      const bx=room.boxG;if(t>35.2&&t<40.7){const l=ss(37.9,38.4,t),a=t*5,hd=D.head.localToWorld(V(0,.185,-.01));const o=V(-.2+Math.cos(a)*1.1,1.3+.3*Math.sin(t*4),-.3+Math.sin(a)*1.1).lerp(V(-.62,.446,-.5),1-ss(35.2,35.8,t));bx.position.copy(o).lerp(hd,l);bx.rotation.set(a*(1-l)*.7*ss(35.2,35.8,t),a*(1-l)+.4*l,.08*l)}else{bx.position.set(-.62,.446,-.5);bx.rotation.set(0,.25,0)}
      room.cans.forEach((c,k)=>{c.position.set(.08+k*.12,.505,-.36-.07*(k%2));});
      room.slice.visible=t>99.4&&t<106.1;if(room.slice.visible){const w=H.g.localToWorld(V(...hp.handR));const bite=0;room.slice.position.set(w.x+.08,w.y+.09,w.z+.1);room.slice.rotation.set(.75,.5+PI*ss(102.9,103.5,t)*0,.1);const fp=ss(101.0,101.5,t);room.slice.rotation.z=.1+PI*fp*0}
      if(t<17){const a=D.g.localToWorld(V(0,.855,.45));room.pad.position.copy(a);room.pad.rotation.set(.3,0,.05*Math.sin(t*5))}else{room.pad.position.set(.3,.475,-.66);room.pad.rotation.set(0,.4,0)}
    }
    // -- smoke & sparkles
    smoke.begin();
    if(!out){
      const white=[.93,.9,.96];
      const jt=V(jp[0],jp[1]+.19,jp[2]+.12);if(t>16&&(t<63||t>70))puffs(Math.max(16,t-3),t+.01,0,1,jt,V(),{},t);
      {const life=2.6,rate=7,b0=Math.floor((t-life)*rate);for(let k=b0;k<t*rate;k++){const a=t-k/rate;if(a<0||a>life||k/rate<16)continue;const q=a/life;smoke.add(jt.x+wob(a*1.5+k,1)*.05*a,jt.y+.17*a,jt.z+wob(a*1.4+k,3)*.04*a,.05+.14*q,...(ench>.5?[.85,.7,1]:white),.3*(1-q)*ss(0,.2,a))}} // wisp from the bowl
      if(t>78&&t<90){H.g.updateMatrixWorld(true);puffs(78.75,81.7,95,5.2,V(-.75,1.4,-1.46),V(.9,.05,1.7),{sp:1.1,s0:.07,s1:.8,up:.1,a:.13,c:white},t)}
      for(const[t0,x0]of[[83.4,0],[84.1,1],[84.8,2]]){const a=t-t0;if(a>0&&a<4)for(let k=0;k<46;k++){const an=k/46*6.283,r=.045+.13*(1-Math.exp(-a));smoke.add(-.74+.13*a+Math.cos(an)*r,1.38+.03*a+Math.sin(an)*r,-1.45+.33*a+.02*Math.sin(an*3+a*3),.05+.03*a,...white,.42*(1-a/4)*ss(0,.15,a))}}
      if(t>90&&t<99)for(let c=0;c<7;c++){const b=90.1+c/2.6;if(b<92.7)puffs(b,b+.14,110,3.8,V(.35,1.28,-1.36),V((rnd(c)-.5)*.8,.1,1.5),{sp:1.2,s0:.07,s1:.5,up:.08,a:.17,c:white},t)}
      const haze=ss(79,86,t)*(1-ss(112.6,114.2,t));if(haze)for(let k=0;k<46;k++){const x=((rnd(k)*6+t*(.05+rnd(k+2)*.06))%6)-3.2;smoke.add(x,.5+rnd(k+5)*1.7+.06*Math.sin(t*.7+k),-2.5+rnd(k+8)*2.9,.9+rnd(k+3)*.7,.82,.72,.95,.085*haze)}
      const cm=win(t,94.4,99.2,1);if(cm){const w=t*5,cx=-.75+(t-94.2)*.22,cy=1.62,seg=[[-.2,.04,.2,.05,.1],[-.09,.13,-.05,.17,.075],[.09,.13,.06,.17,.075],[.2,.05,.3,.02,.05],[.3,.02,.34,.2,.04],[.34,.2,.44,.18,.045],[-.2,.05,-.27,-.1,.015]];for(const[x,p]of[[-.17,0],[-.12,PI],[.13,PI],[.18,0]]){const s=Math.sin(w+p)*.07;seg.push([x,0,x+s*.5,-.14,.028],[x+s*.5,-.14,x+s-Math.max(0,Math.cos(w+p))*.03,-.29,.022])}
        let q=0;for(const[x1,y1,x2,y2,r]of seg){const n=Math.ceil((Math.hypot(x2-x1,y2-y1)/.016+5)*(1+r*22));for(let k=0;k<n;k++,q++){const f=rnd(q),j=(1-cm)*.5;smoke.add(cx+1.25*(mix(x1,x2,f)+(rnd(q+.3)-.5)*(r*1.5+j)),cy+1.25*(mix(y1,y2,f)+(rnd(q+.6)-.5)*(r*1.5+j))+.015*Math.sin(t*3+x1*5),-1.0+(rnd(q+.9)-.5)*.06,.075+r*.7,.97,.95,1,.62*cm)}}}
      const sp=win(t,63.8,71.2,1);if(sp)for(let k=0;k<150;k++){const l=1.2+rnd(k)*1.4,a=(t*1+rnd(k+3)*l)%l,q=a/l,an=k*2.4+t*2,r=t<65?.9*(1-q)+.08:.1+.95*q;smoke.add(jp[0]+Math.cos(an)*r,jp[1]+.1+(rnd(k+1)-.3)*.9*(t<65?1-q:q),jp[2]+Math.sin(an)*r,.03+.035*rnd(k+6),1.6,1.1+rnd(k)*.6,k%2?2:.7,sp*(1-q)*.95)}
      if(t>106&&t<113){const f=H.g.position.y/.42;for(let k=0;k<44;k++){const an=k*2.4+t*.4,r=.1+.3*rnd(k);smoke.add(-.75+Math.cos(an)*r,.55+.3*f*rnd(k+2),-1.6+Math.sin(an)*r*.7,.3,.95,.9,1,.16*f)}if(t>111.75)puffs(111.75,111.9,260,1.2,V(-.75,.56,-1.4),V(0,.1,.3),{sp:2,s0:.1,s1:.4,a:.3,c:[.9,.85,.8]},t)}
      if(t>23.8&&t<54||t>113)for(let k=0;k<70;k++){const x=-3.4+((rnd(k)*3+t*.16*(1+rnd(k+1)))%3),h=t<54?1-ss(53,54,t):ss(113,115,t)*(1-ss(160,161.5,t));smoke.add(x,rnd(k+2)*2+.1+.1*Math.sin(t+k),.1+rnd(k+3)*1.1+.1*Math.sin(t*.7+k*2),.017,1.6,1.3,.7,.75*h*(1-(x+3.4)/3.2))}
      if(t>24&&t<28)puffs(23.95,24.5,120,2.6,V(-3.4,.15,.6),V(1.4,.25,0),{sp:1.1,s0:.2,s1:.8,a:.2,c:[1,.85,.6]},t);
    }else{const fx=hp.x,fz=hp.z;for(let k=Math.floor((t-1.2)*9);k<t*9;k++){const a=t-k/9;if(a<0||a>1.2)continue;smoke.add(fx+(rnd(k)-.5)*.4,.08+a*.18,-6.5+(k/9-4.6)*.92+(rnd(k+4)-.5)*.3,.18+.3*a,1,.75,.55,.14*(1-a/1.2))}}
    smoke.end();
    // -- camera
    const [cp,cl,fov,roll=0]=sh[2](t,u,hp);cam.position.set(cp[0]+wob(t*.5,1)*.012,cp[1]+wob(t*.55,2)*.012,cp[2]);cam.fov=fov;cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(...cl);cam.updateProjectionMatrix();
    if(out){ext.key.position.set(hp.x+3,6,hp.z-9);ext.key.target.position.set(hp.x,0,hp.z);ext.sun.position.z=-80}
    gl.render(scene,cam);
    // -- PS2-ish post: soft upscale + bloom
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.imageSmoothingEnabled=true;ctx.drawImage(gl.domElement,0,0,1920,1080);
    sg.globalCompositeOperation='source-over';sg.filter='brightness(.95) contrast(1.9) blur(3px)';sg.drawImage(gl.domElement,0,0,240,135);sg.filter='none';
    ctx.globalCompositeOperation='screen';ctx.globalAlpha=t>23.8&&t<49||t>113&&t<161?.26:.22;ctx.drawImage(small,0,0,1920,1080);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    hud(ctx,t,lines,KJV);
  }
  return{gl,scene,cam,frame,end:TL.end};
}
