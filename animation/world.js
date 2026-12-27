import {THREE,V,rnd,tex,noise,mat,mesh,box,G,ss,clamp} from './util.js';
const cyl=(a,b,h,n,m,x,y,z,p)=>mesh(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,p);
const planks=(a,b,rep)=>tex(256,256,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=rnd(i)>.5?a:b;g.fillRect(0,i*32,w,32);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,i*32,w,2);g.fillRect(rnd(i+20)*w,i*32,2,32);g.strokeStyle='rgba(0,0,0,.12)';for(let k=0;k<5;k++){g.beginPath();const y=i*32+4+k*6;g.moveTo(0,y);g.bezierCurveTo(80,y+5*rnd(k+i),160,y-5*rnd(k),256,y);g.stroke()}}noise(g,w,h,18)},rep);
const glow=(c)=>tex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const text=(w,h,bg,fn)=>tex(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.textAlign='center';fn(g);noise(g,w,h,14)});

export function smokeJar(){
  const j=new THREE.Group(),glass=new THREE.MeshPhongMaterial({color:'#bfe6e0',transparent:true,opacity:.26,specular:'#ffffff',shininess:90,depthWrite:false});
  const m=(o)=>{o.castShadow=false;return o};
  m(cyl(.072,.075,.15,20,glass,0,.077,0,j));m(cyl(.05,.072,.025,20,glass,0,.164,0,j));cyl(.052,.052,.022,20,mat('#c9a24a'),0,.186,0,j);
  const lab=text(256,96,'#efe2bd',g=>{g.fillStyle='#2c5a34';g.fillRect(0,0,256,8);g.fillRect(0,88,256,8);g.font='bold 38px Rajdhani';g.fillText('SMOKE JAR',128,60)});
  const lb=mesh(new THREE.CylinderGeometry(.0765,.0765,.055,20,1,true,-.95,1.9),mat('#fff',lab,{side:2}),0,.082,0,j);
  j.liquid=cyl(.068,.07,1,18,new THREE.MeshLambertMaterial({color:'#4f9a3c',emissive:'#2f7a1c',emissiveIntensity:.35}),0,.05,0,j);
  const tube=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.18,0),V(0,.25,-.01),V(0,.3,-.05),V(0,.335,-.105)]),12,.0115,8),mat('#7fd6c4',null,{emissive:'#1d5b50'}),0,0,0,j);
  const st=cyl(.009,.009,.09,8,mat('#7fd6c4'),0,.13,.095,j);st.rotation.x=.75;const bw=cyl(.027,.012,.035,12,mat('#a05ad0'),0,.172,.135,j);bw.rotation.x=.45;
  j.ember=mesh(new THREE.SphereGeometry(.019,10,6),new THREE.MeshBasicMaterial({color:'#ff7a1a'}),0,.188,.143,j);
  j.sheen=m(cyl(.079,.08,.165,20,new THREE.MeshBasicMaterial({color:'#9a4dff',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}),0,.085,0,j));
  j.level=v=>{const h=Math.max(.004,.14*v);j.liquid.scale.y=h;j.liquid.position.y=.006+h/2};j.tip=V(0,.335,-.108);return j;
}
export function makeStaff(){const s=new THREE.Group(),m=mat('#6a4526');cyl(.014,.018,1.62,8,m,0,.81,0,s);mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,1.6,0),V(0,1.74,0),V(.05,1.84,0),V(.13,1.83,0),V(.165,1.75,0),V(.13,1.69,0)]),20,.0145,8),m,0,0,0,s);return s}

export function interior(){
  const s=new THREE.Group(),W=3.5,Z=3,H=2.75;
  const wall=tex(128,128,(g,w,h)=>{g.fillStyle='#8a6f8f';g.fillRect(0,0,w,h);g.fillStyle='rgba(60,35,80,.28)';for(let i=0;i<4;i++)g.fillRect(i*32,0,14,h);g.fillStyle='rgba(255,220,170,.16)';for(let i=0;i<4;i++)for(let k=0;k<4;k++){g.beginPath();g.arc(i*32+23,k*32+(i%2)*16,3,0,7);g.fill()}noise(g,w,h,16)});
  const wm=(u,v)=>{const t=wall.clone();t.repeat.set(u,v);return mat('#ffffff',t)};
  const pl=(w,h,m,x,y,z,ry,rx=0)=>{const o=mesh(new THREE.PlaneGeometry(w,h,Math.ceil(w*3),Math.ceil(h*3)),m,x,y,z,s);o.rotation.set(rx,ry,0);o.castShadow=false;return o};
  pl(9,11,mat('#fff',planks('#7d4f2d','#8f5e38',[3.9,4.8])),0,0,2.5,0,-Math.PI/2);
  pl(7,6,mat('#a89a94'),0,H,0,0,Math.PI/2);
  // back wall with a window hole faked by an emissive sunset pane
  pl(7,H,wm(4,1.5),0,H/2,-Z,0);pl(6,H,wm(3.5,1.5),W,H/2,0,-Math.PI/2);pl(7,H,wm(4,1.5),0,H/2,Z,Math.PI);
  // left wall, door opening z in [.1,1.1]
  pl(1.9,H,wm(1.1,1.5),-W,H/2,2.05,Math.PI/2);pl(3.1,H,wm(1.8,1.5),-W,H/2,-1.45,Math.PI/2);pl(1,H-2.15,wm(.6,.33),-W,2.15+(H-2.15)/2,.6,Math.PI/2);
  const tr=mat('#e6dccb');for(const z of[.06,1.14])box(.1,2.2,.09,tr,-W,1.1,z,s);box(.1,.09,1.17,tr,-W,2.19,.6,s);
  for(const[a,b,c,d]of[[7,.03,0,-Z],[7,.03,0,Z]])box(a,.12,b,tr,c,.06,d,s);box(.03,.12,6,tr,W,.06,0,s);box(.03,.12,3.1,tr,-W,.06,-1.45,s);
  const dt=tex(64,128,(g,w,h)=>{g.fillStyle='#7a3f2a';g.fillRect(0,0,w,h);g.strokeStyle='#4d2417';g.lineWidth=3;for(const[y,b]of[[8,46],[64,54]])for(const x of[8,36])g.strokeRect(x,y,20,b);noise(g,w,h,20)});
  s.door=new THREE.Group();s.door.position.set(-W,0,.1);s.add(s.door);box(.05,2.13,1,mat('#fff',dt),0,1.07,.5,s.door);mesh(new THREE.SphereGeometry(.035,10,8),mat('#d8b24e',null,{emissive:'#6b4a10'}),.055,1.02,.9,s.door);
  // light beyond the door
  s.portal=mesh(new THREE.PlaneGeometry(3,3.2),new THREE.MeshBasicMaterial({color:'#ffe9b0'}),-W-.9,1.3,.6,s);s.portal.rotation.y=Math.PI/2;s.portal.castShadow=false;
  s.rays=[];for(let i=0;i<7;i++){const t=tex(64,16,(g,w,h)=>{const r=g.createLinearGradient(0,0,w,0);r.addColorStop(0,'rgba(255,225,150,.55)');r.addColorStop(1,'rgba(255,225,150,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});const m=mesh(new THREE.PlaneGeometry(3.6,2.1),new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:2,opacity:0}),-W+1.75,1.05,.13+i*.157,s);m.castShadow=m.receiveShadow=false;s.rays.push(m)}
  // window
  const sky=tex(128,96,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#40306e');r.addColorStop(.55,'#d8607a');r.addColorStop(1,'#ffc163');g.fillStyle=r;g.fillRect(0,0,w,h);g.fillStyle='#ffe9a8';g.beginPath();g.arc(84,66,9,0,7);g.fill();g.fillStyle='#2b2145';g.fillRect(0,80,w,20);for(let i=0;i<6;i++){g.beginPath();g.moveTo(i*24-4,80);g.lineTo(i*24+8,68);g.lineTo(i*24+20,80);g.fill()}});
  mesh(new THREE.PlaneGeometry(1.3,.95),new THREE.MeshBasicMaterial({map:sky}),1.75,1.62,-Z+.01,s).castShadow=false;
  for(const[w,h,x,y]of[[1.42,.07,1.75,2.13],[1.5,.08,1.75,1.11],[.07,1,1.08,1.62],[.07,1,2.42,1.62],[.04,.95,1.75,1.62],[1.3,.04,1.75,1.62]])box(w,h,.07,tr,x,y,-Z+.03,s);
  const cur=mat('#a8544a');for(const x of[.98,2.52]){const c=mesh(new THREE.PlaneGeometry(.42,1.35,16,1),cur,x,1.62,-Z+.12,s);const p=c.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.035*Math.sin(p.getX(i)*48));c.geometry.computeVertexNormals();cur.side=2}
  // couch
  const ct=tex(64,64,(g,w,h)=>{g.fillStyle='#9a5a42';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<w;i+=8)g.fillRect(i,0,4,h);noise(g,w,h,30)},[3,2]),cm=mat('#fff',ct);
  const rb=(w,h,d,x,y,z,r=.07)=>{const sh=new THREE.Shape(),a=w/2-r,b=h/2-r;sh.absarc(a,b,r,0,Math.PI/2);sh.absarc(-a,b,r,Math.PI/2,Math.PI);sh.absarc(-a,-b,r,Math.PI,Math.PI*1.5);sh.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const g=new THREE.ExtrudeGeometry(sh,{depth:d-2*r*.6,bevelSize:r*.5,bevelThickness:r*.6,bevelSegments:3,curveSegments:5});g.translate(0,0,-d/2+r*.6);const uv=g.attributes.uv;return mesh(g,cm,x,y,z,s)};
  rb(2.5,.3,.95,-.2,.2,-1.95);for(const x of[-.75,.35])rb(1.07,.18,.82,x,.4,-1.83,.08);for(const x of[-.75,.35]){const b=rb(1.07,.6,.24,x,.74,-2.3,.1);b.rotation.x=-.16}rb(.24,.62,.98,-1.45,.35,-1.93,.1);rb(.24,.62,.98,1.05,.35,-1.93,.1);
  const pil=mesh(new THREE.SphereGeometry(1,16,12),mat('#e0b040'),.98-.12,.62,-1.95,s);pil.scale.set(.09,.2,.22);
  // rug + table
  const rug=tex(256,160,(g,w,h)=>{g.fillStyle='#24485c';g.fillRect(0,0,w,h);g.strokeStyle='#e4c07a';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);g.strokeStyle='#b5493f';g.strokeRect(22,22,w-44,h-44);g.fillStyle='#e4c07a';for(let i=0;i<5;i++){g.save();g.translate(48+i*40,80);g.rotate(Math.PI/4);g.fillRect(-13,-13,26,26);g.fillStyle='#b5493f';g.fillRect(-6,-6,12,12);g.fillStyle='#e4c07a';g.restore()}noise(g,w,h,30)});
  pl(3.4,2.1,mat('#fff',rug),-.2,.008,-.55,0,-Math.PI/2);
  const wd=mat('#fff',planks('#5a3520','#6b4026',[1,.6]));box(1.25,.05,.55,wd,-.2,.42,-.5,s);for(const x of[-.76,.36])for(const z of[-.72,-.28])box(.05,.4,.05,wd,x,.2,z,s);
  // tv
  s.tv=tex(160,112,()=>{});const tv=s.tvg=new THREE.Group();tv.position.set(-.2,0,2.55);tv.rotation.y=Math.PI;s.add(tv);box(1.5,.45,.45,wd,0,.225,0,tv);box(.95,.72,.5,mat('#26262c'),0,.83,0,tv);const sc=mesh(new THREE.PlaneGeometry(.8,.58),new THREE.MeshBasicMaterial({map:s.tv}),0,.85,.256,tv);sc.castShadow=false;box(.34,.09,.26,mat('#15151c'),.52,.5,.02,tv);box(.2,.012,.01,mat('#3aa0ff',null,{emissive:'#3aa0ff'}),.52,.51,.155,tv);
  // posters
  const po=(x,y,w,h,t,wallz=-Z+.012,ry=0)=>{const m=mesh(new THREE.PlaneGeometry(w,h),mat('#fff',t),x,y,wallz,s);m.rotation.y=ry;m.castShadow=false};
  po(-1.55,1.75,.72,1,text(180,250,'#e9803a',g=>{g.fillStyle='#ffd769';g.beginPath();g.arc(90,110,62,0,7);g.fill();g.fillStyle='#7a2d4d';g.beginPath();g.moveTo(0,190);g.lineTo(60,120);g.lineTo(100,170);g.lineTo(140,110);g.lineTo(180,180);g.lineTo(180,250);g.lineTo(0,250);g.fill();g.fillStyle='#fff3d0';g.font='bold 32px Rajdhani';g.fillText('GOOD',90,212);g.fillText('VIBES ONLY',90,238)}));
  po(-.35,1.86,.95,.62,text(240,156,'#1c2340',g=>{g.fillStyle='#f0e6c8';g.font='bold 27px Rajdhani';g.fillText('LEBANON',120,132);g.fillStyle='#3c7d4e';for(let i=0;i<4;i++){g.beginPath();g.moveTo(120,14+i*18);g.lineTo(120-26-i*13,44+i*18);g.lineTo(120+26+i*13,44+i*18);g.fill()}g.fillStyle='#6a4526';g.fillRect(114,98,12,12)}));
  // shelf, lamp, plant, beanbag
  const sh=new THREE.Group();sh.position.set(3.2,0,-1.4);s.add(sh);for(let i=0;i<5;i++)box(.36,.04,1.3,wd,0,.1+i*.45,0,sh);for(const z of[-.66,.66])box(.36,1.95,.04,wd,0,.97,z,sh);for(let i=0;i<46;i++){const r=i%4,h=.22+rnd(i)*.13,z=-.58+Math.floor(i/4)*.1;if(rnd(i+77)>.18)box(.22,h,.07,mat(['#b5493f','#e0b040','#2f7d5b','#3f6fa8','#d9c9a8','#70407f'][Math.floor(rnd(i+5)*6)]),0,.12+r*.45+h/2,z,sh)}
  cyl(.02,.02,1.5,8,mat('#3a3a40'),1.55,.75,-2.45,s);cyl(.16,.18,.04,16,mat('#3a3a40'),1.55,.02,-2.45,s);s.shade=cyl(.14,.24,.3,18,mat('#ffdf9e',null,{emissive:'#ffb347',emissiveIntensity:.9}),1.55,1.6,-2.45,s);s.shade.castShadow=false;
  cyl(.17,.13,.32,14,mat('#c96f45'),-2.95,.16,-2.45,s);const lf=mat('#3f8a4c',null,{side:2});for(let i=0;i<16;i++){const g=new THREE.PlaneGeometry(.12,.75,2,5);g.translate(0,.375,0);const p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)/.75;p.setZ(k,y*y*.42);p.setX(k,p.getX(k)*Math.sin(Math.PI*Math.min(.96,y*.85+.12)))}g.computeVertexNormals();const l=mesh(g,lf,-2.95,.3,-2.45,s);l.rotation.y=i*2.4;l.scale.setScalar(.8+rnd(i)*.6)}
  const bb=mesh(new THREE.SphereGeometry(1,18,14),mat('#3f6fa8'),2.35,.26,-.1,s);bb.scale.set(.48,.32,.48);
  // clutter: cans
  s.cans=[];for(let i=0;i<3;i++){const c=cyl(.033,.033,.12,12,mat(['#c33','#39c','#e0b040'][i]),.1+i*.12,.505,-.36-.07*(i%2),s);s.cans.push(c)}
  // pizza
  const pz=tex(128,128,(g)=>{g.fillStyle='#d99a4a';g.fillRect(0,0,128,128);g.fillStyle='#f2c14e';g.beginPath();g.arc(64,64,54,0,7);g.fill();g.fillStyle='#b8321f';for(let i=0;i<13;i++){const a=i*2.4,r=8+i*3.4;g.beginPath();g.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,7,0,7);g.fill()}noise(g,128,128,26)});
  const lidt=text(128,128,'#dcc9a4',g=>{g.fillStyle='#b8321f';g.font='bold 34px Rajdhani';g.fillText('PIZZA',64,58);g.font='bold 15px Rajdhani';g.fillText('HOT & UNTURNED',64,82)});
  s.boxG=new THREE.Group();s.add(s.boxG);const card=mat('#cdb88f');mesh(new THREE.BoxGeometry(.36,.045,.36),[card,card,mat('#fff',lidt),card,card,card],0,.024,0,s.boxG);
  s.slice=new THREE.Group();s.add(s.slice);{const g=new THREE.CylinderGeometry(.17,.17,.014,8,1,false,-.36,.72);const m=mesh(g,mat('#fff',pz),0,0,-.1,s.slice);const cr=mesh(new THREE.TorusGeometry(.17,.013,6,8,.72),mat('#b9712f'),0,.002,-.1,s.slice);cr.rotation.set(Math.PI/2,0,Math.PI/2-.36);}
  // game controller
  s.pad=new THREE.Group();s.add(s.pad);{const m=mat('#24242c');box(.13,.03,.06,m,0,0,0,s.pad);for(const x of[-.06,.06]){const c=mesh(new THREE.CapsuleGeometry(.02,.05,4,8),m,x,-.01,-.03,s.pad);c.rotation.x=1.2}}
  // flying papers
  s.papers=[];for(let i=0;i<26;i++){const p=mesh(new THREE.PlaneGeometry(.15,.2),mat(['#f0ead8','#f0ead8','#e0b040','#9fc7e0'][i%4],null,{side:2}),0,-1,0,s);s.papers.push(p)}
  // rune ring
  const ru=tex(512,512,(g,w)=>{g.clearRect(0,0,w,w);g.strokeStyle='#e9b6ff';g.lineWidth=5;for(const r of[245,190,110]){g.beginPath();g.arc(256,256,r,0,7);g.stroke()}g.fillStyle='#ffe9ff';g.font='bold 40px serif';g.textAlign='center';const T='הושע בן בארי בלי גבול ';for(let i=0;i<T.length;i++){g.save();g.translate(256,256);g.rotate(-i/T.length*6.283);g.fillText(T[i],0,-205);g.restore()}g.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI*2/3+(i>3?Math.PI/3:0);if(i==4)g.moveTo(256+110*Math.sin(Math.PI/3),256-110*Math.cos(Math.PI/3));g.lineTo(256+110*Math.sin(a),256-110*Math.cos(a))}g.stroke()});
  s.ring=mesh(new THREE.PlaneGeometry(2.2,2.2),new THREE.MeshBasicMaterial({map:ru,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:2}),-.2,.47,-.5,s);s.ring.rotation.x=-Math.PI/2;s.ring.castShadow=s.ring.receiveShadow=false;
  s.beam=mesh(new THREE.CylinderGeometry(.16,.3,2.4,20,1,true),new THREE.MeshBasicMaterial({color:'#c88bff',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:2}),-.2,1.6,-.5,s);s.beam.castShadow=false;
  // lights
  s.hemi=new THREE.HemisphereLight('#a99ad0','#5a3a2c',1.25);s.add(s.hemi);
  const L=s.lamp=new THREE.PointLight('#ffb25e',7,8,1.6);L.position.set(1.45,1.75,-2);s.add(L);
  const k=s.key=new THREE.SpotLight('#ffdcae',38,12,.85,.7,1.5);k.position.set(1.9,2.65,2.3);k.target.position.set(-.4,.6,-1.1);k.castShadow=true;k.shadow.mapSize.set(1024,1024);k.shadow.bias=-.002;k.shadow.normalBias=.02;k.shadow.radius=3;s.add(k,k.target);
  s.tvl=new THREE.PointLight('#6fa8ff',3,5,1.4);s.tvl.position.set(-.2,1,1.9);s.add(s.tvl);
  s.dl=new THREE.PointLight('#ffd98a',0,9,1.1);s.dl.position.set(-3.45,2.5,.6);s.add(s.dl);
  s.mag=new THREE.PointLight('#b45cff',0,6,1.2);s.mag.position.set(-.2,1.3,-.4);s.add(s.mag);
  return s;
}

export function exterior(){
  const s=new THREE.Group();
  const sky=tex(16,256,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#2b2a63');r.addColorStop(.28,'#8a4a86');r.addColorStop(.42,'#ef7a5e');r.addColorStop(.5,'#ffd27a');r.addColorStop(1,'#ffd27a');g.fillStyle=r;g.fillRect(0,0,w,h)});
  const d=mesh(new THREE.SphereGeometry(90,24,16),new THREE.MeshBasicMaterial({map:sky,side:1,fog:false}),0,0,0,s);d.castShadow=false;
  s.sun=mesh(new THREE.PlaneGeometry(34,34),new THREE.MeshBasicMaterial({map:glow('rgba(255,244,205,1)'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),0,9,-80,s);s.sun.castShadow=false;
  const gr=tex(128,128,(g,w,h)=>{g.fillStyle='#5c8a3e';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.fillStyle=rnd(i)>.5?'#6f9c48':'#467233';g.fillRect(rnd(i+3)*w,rnd(i+7)*h,1.5,4)}},[40,40]);
  const as=tex(128,128,(g,w,h)=>{g.fillStyle='#54515a';g.fillRect(0,0,w,h);noise(g,w,h,50)},[4,40]),cc=tex(64,64,(g,w,h)=>{g.fillStyle='#b9ad9f';g.fillRect(0,0,w,h);noise(g,w,h,30);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,w,2)},[1,70]);
  const fl=(w,h,m,x,y,z)=>{const o=mesh(new THREE.PlaneGeometry(w,h,2,20),m,x,y,z,s);o.rotation.x=-Math.PI/2;o.castShadow=false};
  fl(140,140,mat('#fff',gr),0,0,0);fl(6,120,mat('#fff',as),0,.012,0);for(const x of[-4.1,4.1])fl(1.5,120,mat('#fff',cc),x,.05,0);for(const x of[-3.2,3.2])box(.3,.12,120,mat('#a39a8e'),x,.03,0,s);
  for(let i=0;i<26;i++)box(.12,.01,1.6,mat('#e8c860'),0,.016,-50+i*4,s);
  const side=c=>tex(64,64,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<h;i+=8)g.fillRect(0,i,w,1.5);noise(g,w,h,14)},[3,2]);
  const roof=tex(64,64,(g,w,h)=>{for(let i=0;i<8;i++)for(let k=0;k<8;k++){g.fillStyle=`hsl(12,28%,${20+rnd(i*8+k)*12}%)`;g.fillRect(i*8+(k%2)*4,k*8,7.5,7.5)}},[4,3]);
  const win=mat('#ffdf8a',null,{emissive:'#ffb445',emissiveIntensity:.9}),wh=mat('#eee5d6');
  const cols=['#c9b28e','#8fa7b5','#b98a78','#9db08a','#c7a0a8'];
  for(let i=0;i<14;i++){const sd=i%2?1:-1,z=6-Math.floor(i/2)*11,h=new THREE.Group();h.position.set(sd*11,0,z);h.rotation.y=sd>0?-Math.PI/2:Math.PI/2;s.add(h);
    box(7,3,6,mat('#fff',side(cols[i%5])),0,1.5,0,h);const sh=new THREE.Shape([new THREE.Vector2(-3.9,0),new THREE.Vector2(3.9,0),new THREE.Vector2(0,2.3)]);const rg=new THREE.ExtrudeGeometry(sh,{depth:6.8,bevelEnabled:false});rg.translate(0,3,-3.4);mesh(rg,[mat('#fff',side(cols[i%5])),mat('#fff',roof)],0,0,0,h);
    box(1,2.1,.1,mat(['#7a3f2a','#2f5d6b','#8c3b25'][i%3]),0,1.05,3.03,h);box(1.6,.2,1.2,mat('#a39a8e'),0,.1,3.5,h);for(const x of[-2.2,2.2]){box(1.5,1.2,.08,wh,x,1.7,3.02,h);box(1.3,1,.1,win,x,1.7,3.03,h);box(.06,1,.12,wh,x,1.7,3.04,h);box(1.3,.06,.12,wh,x,1.7,3.04,h)}box(.8,1.6,.8,mat('#8a4b3c'),2,5,-.6,h);
    fl(1.2,4,mat('#b9ad9f'),0,0,0)}
  for(let i=0;i<16;i++){const sd=i%2?1:-1,x=sd*(6.1+rnd(i)),z=11-Math.floor(i/2)*11;cyl(.13,.2,2.4,8,mat('#5a3d28'),x,1.2,z,s);for(let k=0;k<5;k++){const g=new THREE.IcosahedronGeometry(1,1);const p=g.attributes.position;const m=mesh(g,mat(['#c9702e','#d99a35','#a84a2a'][(i+k)%3],null,{flatShading:true}),x+(rnd(i*7+k)-.5)*1.6,2.9+rnd(i+k*3)*1.3,z+(rnd(i*3+k)-.5)*1.6,s);m.scale.setScalar(.75+rnd(k+i)*.5)}}
  for(let i=0;i<7;i++)for(const sd of[-1,1]){const z=5-i*11;cyl(.05,.07,4.2,8,mat('#33343c'),sd*3.55,2.1,z,s);box(.8,.07,.1,mat('#33343c'),sd*3.2,4.2,z,s);const l=mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color:'#fff0b8'}),sd*2.85,4.12,z,s);const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glow('rgba(255,220,140,.8)'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.setScalar(1.6);gl.position.copy(l.position);s.add(gl)}
  // car
  const car=new THREE.Group();car.position.set(2.1,0,-10);s.add(car);const cm=new THREE.MeshPhongMaterial({color:'#2f7f86',specular:'#fff',shininess:50});const cs=new THREE.Shape();cs.moveTo(-2,.35);cs.lineTo(-2.05,.85);cs.lineTo(-1.2,.95);cs.lineTo(-.7,1.42);cs.lineTo(.75,1.42);cs.lineTo(1.3,.95);cs.lineTo(2,.8);cs.lineTo(2.05,.35);const cg=new THREE.ExtrudeGeometry(cs,{depth:1.45,bevelSize:.08,bevelThickness:.08,bevelSegments:2});cg.translate(0,0,-.72);mesh(cg,cm,0,0,0,car);car.rotation.y=Math.PI/2;for(const x of[-1.25,1.25])for(const z of[-.75,.75]){const w=cyl(.34,.34,.2,16,mat('#16161a'),x,.34,z,car);w.rotation.x=Math.PI/2}box(1.35,.36,1.64,mat('#22303c'),.03,1.17,0,car);
  // town sign
  const sg=text(512,256,'#2f6b4a',g=>{g.strokeStyle='#f2ead2';g.lineWidth=10;g.strokeRect(12,12,488,232);g.fillStyle='#f2ead2';g.font='bold 34px Rajdhani';g.fillText('WELCOME TO',256,72);g.font='bold 62px Rajdhani';g.fillText('NEW SAMARIA',256,136);g.font='bold 30px Rajdhani';g.fillText('POP. 722 · TWINNED WITH JEZREEL',256,196)});
  s.sign=new THREE.Group();s.sign.position.set(-5.4,0,9.4);s.sign.rotation.y=.35;s.add(s.sign);box(2.3,1.15,.08,mat('#fff',sg),0,1.55,0,s.sign);for(const x of[-.9,.9])box(.1,1.5,.1,wh,x,.7,-.06,s.sign);
  s.add(new THREE.HemisphereLight('#c7a0d8','#6a5a3a',1.5));const k=new THREE.DirectionalLight('#ffb46a',2.6);k.position.set(3,6,-9);s.add(k,k.target);const f=new THREE.DirectionalLight('#8f8ad8',1.1);f.position.set(-3,3,8);s.add(f);
  s.key=k;k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:40});k.shadow.bias=-.002;k.shadow.normalBias=.03;
  return s;
}
export function drawTV(t,x){ // the game on the telly
  const g=x.g,w=160,h=112;g.fillStyle='#2a1a5e';g.fillRect(0,0,w,h);g.fillStyle='#e8734a';g.beginPath();g.arc(110,60,24,0,7);g.fill();g.fillStyle='#5b3a9e';for(let i=0;i<6;i++){const X=((i*40-t*20)%240+240)%240-40;g.beginPath();g.moveTo(X,86);g.lineTo(X+24,46);g.lineTo(X+48,86);g.fill()}
  g.fillStyle='#3fae6a';g.fillRect(0,86,w,30);g.fillStyle='#2b7d4b';for(let i=0;i<12;i++)g.fillRect(((i*16-t*60)%192+192)%192-16,86,8,5);
  const ob=((160-t*60)%190+190)%190-15,jump=clamp(1-Math.abs(ob-34)/30);g.fillStyle='#c33';g.fillRect(ob,74,9,12);const y=70-Math.sin(jump*1.57)*26;g.fillStyle='#ffd769';g.fillRect(30,y,12,10);g.fillStyle='#fff';g.fillRect(30,y+10,12,6);g.fillStyle='#000';g.fillRect(38,y+3,2,3);
  g.fillStyle='#fff';g.font='bold 11px Rajdhani';g.textAlign='left';g.fillText('SCORE '+String(Math.floor(t*37)).padStart(6,'0'),5,12);g.fillText('♥♥♡',128,12);x.needsUpdate=true;
}
// deterministic smoke: every puff is a pure function of time
export class Smoke{
  constructor(max=1600){this.max=max;const g=this.g=new THREE.BufferGeometry();this.p=new Float32Array(max*3);this.c=new Float32Array(max*4);this.s=new Float32Array(max);
    g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('col',new THREE.BufferAttribute(this.c,4));g.setAttribute('size',new THREE.BufferAttribute(this.s,1));
    const t=tex(64,64,(c)=>{c.clearRect(0,0,64,64);for(let i=0;i<9;i++){const a=i*2.4,r=i*1.7,x=32+Math.cos(a)*r,y=32+Math.sin(a)*r,q=c.createRadialGradient(x,y,0,x,y,16);q.addColorStop(0,'rgba(255,255,255,.26)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,64,64)}});
    this.m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{t:{value:t},h:{value:480}},transparent:true,depthWrite:false,vertexShader:'attribute vec4 col;attribute float size;uniform float h;varying vec4 c;varying float r;void main(){c=col;r=position.x*9.+position.z*7.;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(900.,size*h*projectionMatrix[1][1]/-m.z*.5);}',fragmentShader:'uniform sampler2D t;varying vec4 c;varying float r;void main(){vec2 p=gl_PointCoord-.5;float a=sin(r),b=cos(r);p=mat2(b,a,-a,b)*p+.5;gl_FragColor=vec4(c.rgb,c.a*texture2D(t,p).a);\n#include <colorspace_fragment>\n}'}));this.m.frustumCulled=false;this.m.renderOrder=5;this.n=0}
  begin(){this.n=0} add(x,y,z,size,r,g,b,a){if(this.n>=this.max||a<=.002)return;const i=this.n++;this.p.set([x,y,z],i*3);this.c.set([r,g,b,a],i*4);this.s[i]=size}
  end(){this.g.setDrawRange(0,this.n);for(const k of['position','col','size'])this.g.attributes[k].needsUpdate=true}
}
