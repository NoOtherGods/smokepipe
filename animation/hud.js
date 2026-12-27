import {ss,clamp,win,K,rnd} from './util.js';
const wrap=(c,s,w)=>{const o=[];let l='';for(const x of s.split(' ')){if(c.measureText(l+x).width>w&&l){o.push(l.trim());l=''}l+=x+' '}o.push(l.trim());return o};
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const st=(c,s,x,y,f,o='#000',w=8)=>{c.lineJoin='round';c.strokeStyle=o;c.lineWidth=w;c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y)};
function jarIcon(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#6fc04a';rr(c,-26,-14,52,50,8);c.fill();c.strokeStyle='#d7fff4';c.lineWidth=5;rr(c,-30,-26,60,66,12);c.stroke();c.fillStyle='#c9a24a';c.fillRect(-22,-40,44,14);c.restore()}
export function hud(c,t,lines,KJV){
  c.textBaseline='alphabetic';c.textAlign='center';
  if(t<4.6){ // boot + title
    const a=ss(.2,.7,t)*(1-ss(4.2,4.6,t));c.globalAlpha=a;
    for(let i=0;i<46;i++){const x=(rnd(i)*1920+t*20*(rnd(i+3)-.5)),h=100+rnd(i+1)*520,w=26+rnd(i+2)*30,k=.10+.10*Math.sin(t*1.4+i);const g=c.createLinearGradient(0,1080-h,0,1080);g.addColorStop(0,`rgba(150,90,255,${k})`);g.addColorStop(1,`rgba(40,70,200,${k*1.6})`);c.fillStyle=g;c.fillRect(x,1080-h*ss(0,1.6,t),w,h)}
    const b=ss(.7,1.5,t);c.globalAlpha=a*b;c.font='900 128px Cinzel';c.shadowColor='#b98bff';c.shadowBlur=40;c.fillStyle='#ffe7ad';c.fillText('WHEN THE PROPHET',960,430);c.fillText('COMES TO TOWN',960,575);c.shadowBlur=0;
    c.font='600 46px Rajdhani';c.fillStyle='#d9c9ff';c.globalAlpha=a*ss(1.8,2.4,t);c.fillText('and hits your smoke jar with the unlimited usage enchantment',960,665);
    c.globalAlpha=a*ss(2.5,2.6,t)*(Math.sin(t*9)>-.4?1:.15);c.font='700 42px Rajdhani';c.fillStyle='#fff';c.fillText('PRESS START',960,850);c.globalAlpha=1;return}
  // letterbox
  const lb=ss(4.6,5,t)*(1-ss(15.3,15.6,t))+ss(23.8,24.4,t)*(1-ss(49.4,49.55,t))+ss(62.6,63,t)*(1-ss(65.6,66,t))+ss(113.2,114.4,t)*(1-ss(148.4,149.2,t));
  if(lb>0){c.fillStyle='#000';c.fillRect(0,0,1920,118*lb);c.fillRect(0,1080-118*lb,1920,118*lb)}
  // place cards
  const card=(a,b,x,y)=>{const k=win(t,a,b,.6);if(k){c.globalAlpha=k;c.textAlign='left';c.font='700 64px Cinzel';st(c,x,110,820,'#ffe7ad');c.font='600 38px Rajdhani';st(c,y,112,872,'#fff');c.textAlign='center';c.globalAlpha=1}};
  card(5,8.3,'NEW SAMARIA','Suburbs. The latter days of a Tuesday.');card(15.8,17,"SOME DUDE'S HOUSE",'7:22 PM');
  // mode toasts
  const toast=(a,b,x,col)=>{const k=ss(a,a+.25,t)*(1-ss(b,b+.3,t));if(k){c.save();c.translate((1-k)*-700,0);c.fillStyle='rgba(12,10,30,.82)';rr(c,70,150,620,92,14);c.fill();c.fillStyle=col;c.fillRect(70,150,14,92);c.textAlign='left';c.font='700 48px Rajdhani';c.fillStyle='#fff';c.fillText(x,112,212);c.restore()}};
  toast(25,28,'PROPHET MODE: ON','#ffc94a');toast(49.6,52.6,'PROPHET MODE: OFF','#58d6a4');toast(80,82.4,'+10 FELLOWSHIP','#58d6a4');toast(90.4,92.6,'LUNGS  -5 HP','#ff5a5a');toast(106.6,109,'SKILL: LEVITATION  LV.7','#8fb4ff');toast(152.4,155.2,'+100 BROTHERHOOD','#ffc94a');
  if(t>49.4&&t<49.6){c.fillStyle=`rgba(255,255,255,${.5*(1-(t-49.4)/.2)})`;c.fillRect(0,0,1920,1080)}
  if(t>64.95&&t<65.9){c.fillStyle=`rgba(240,215,255,${.95*Math.exp(-(t-64.95)*5)})`;c.fillRect(0,0,1920,1080)}
  // enchantment pop-up
  const e=ss(66.1,66.5,t)*(1-ss(70.2,70.5,t));if(e){c.save();c.translate(960,268);c.scale(.6+.4*e,.6+.4*e);c.globalAlpha=e;c.fillStyle='rgba(18,8,36,.9)';rr(c,-450,-150,900,268,18);c.fill();c.strokeStyle=`hsl(${275+25*Math.sin(t*4)},90%,65%)`;c.lineWidth=6;c.stroke();
    c.fillStyle='rgba(170,90,255,.25)';rr(c,-420,-120,206,208,14);c.fill();jarIcon(c,-317,-14,1.75,t);c.textAlign='left';c.font='700 62px Rajdhani';c.fillStyle='#ffe28a';c.fillText('Smoke Jar',-180,-62);c.font='600 44px Rajdhani';c.fillStyle='#d3a3ff';c.fillText('Enchantment: Unlimited Usage',-180,-6);c.fillStyle='#fff';c.fillText('Uses:',-180,62);
    const n=K(t,[[66.6,0],[67.9,1]]);c.font=n<1?'700 58px Rajdhani':'700 96px Rajdhani';c.fillStyle='#8dff9a';c.fillText(n<1?String(Math.floor(1+n**4*9998)):'∞',-70,n<1?66:80);c.restore();c.globalAlpha=1}
  // subtitles
  for(const l of lines){const pad=.35;if(t<l.t-.05||t>l.t+l.d+pad)continue;const next=lines.find(x=>x.t>l.t&&x.t<l.t+l.d+pad);if(next&&t>=next.t-.05)continue;
    const kj=l.mode==='kjv',size=kj?52:50;c.font=kj?`700 ${size}px Cinzel`:`700 ${size}px Rajdhani`;const full=wrap(c,l.text,kj?1450:1150);
    if(kj){const y=1080-150-(full.length-1)*62;full.forEach((s,i)=>st(c,s,960,y+i*62,'#ffe7ad','rgba(20,8,0,.9)',10));if(l.ref){c.font='600 38px Rajdhani';c.fillStyle='#d8c9a4';c.fillText(l.ref,960,1080-48)}}
    else{const h=70+full.length*58+(l.ref?38:0),y=1010-h,n=Math.floor((t-l.t)/Math.max(.4,l.d*.85)*l.text.length)+1;c.fillStyle='rgba(16,18,58,.84)';rr(c,330,y,1260,h,18);c.fill();c.strokeStyle='#cfd6ff';c.lineWidth=5;c.stroke();
      const nm=l.who==='HOSEA'?'HOSEA':'MAIN CHARACTER';c.font='700 38px Rajdhani';const w=c.measureText(nm).width+52;c.fillStyle=l.who==='HOSEA'?'#8c3b25':'#5a3f8f';rr(c,366,y-32,w,60,12);c.fill();c.stroke();c.textAlign='left';c.fillStyle='#fff';c.fillText(nm,392,y+11);
      c.font=`700 ${size}px Rajdhani`;let k=n;full.forEach((s,i)=>{c.fillText(s.slice(0,Math.max(0,k)),384,y+84+i*58);k-=s.length+1});if(l.ref){c.font='600 34px Rajdhani';c.fillStyle='#b9c0ff';c.fillText(l.ref,384,y+h-22)}c.textAlign='center'}
  }
  // golden dissolve, end card
  const gd=Math.max(0,1-Math.abs(t-113.1)/.55);if(gd){c.fillStyle=`rgba(255,238,190,${gd})`;c.fillRect(0,0,1920,1080)}
  const f=ss(161.2,161.6,t)*(1-ss(161.6,162,t));if(f){c.fillStyle=`rgba(0,0,0,${f})`;c.fillRect(0,0,1920,1080)}
  if(t>4.6&&t<5.1){c.fillStyle=`rgba(0,0,0,${1-(t-4.6)*2})`;c.fillRect(0,0,1920,1080)}
  const en=ss(162.2,163,t);if(en){c.globalAlpha=en;c.font='900 96px Cinzel';st(c,'HOSEA WILL RETURN',960,210,'#ffe7ad','rgba(20,8,0,.9)',14);c.font='600 44px Rajdhani';st(c,'"O Israel, return unto the LORD thy God."  Hosea 14:1',960,285,'#fff');c.globalAlpha=1}
  const bk=ss(166,166.9,t);if(bk){c.fillStyle=`rgba(0,0,0,${bk})`;c.fillRect(0,0,1920,1080)}
}
