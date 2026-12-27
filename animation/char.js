import {THREE,V,clamp,ss,mix,G,rnd,tex,noise,mat,mesh} from './util.js';

// A deforming tube: rings swept along a path every frame, so joints bend like skinned cloth.
class Loft{
  constructor(rows,cols,material,parent){
    this.r=rows;this.c=cols;const g=this.g=new THREE.BufferGeometry(),n=rows*(cols+1),uv=[],ix=[];
    for(let i=0;i<rows;i++)for(let j=0;j<=cols;j++)uv.push(j/cols,i/(rows-1));
    for(let i=0;i<rows-1;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;ix.push(a,b,a+1,b,b+1,a+1)}
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
    this.m=mesh(g,material,0,0,0,parent);this.m.frustumCulled=false;material.side=THREE.DoubleSide;
  }
  set(fn){ // fn(v,angle,row) -> Vector3
    const p=this.g.attributes.position;let k=0;
    for(let i=0;i<this.r;i++)for(let j=0;j<=this.c;j++){const q=fn(i/(this.r-1),j/this.c*Math.PI*2,i);p.setXYZ(k++,q.x,q.y,q.z)}
    p.needsUpdate=true;this.g.computeVertexNormals();
    const n=this.g.attributes.normal,a=V(),b=V();
    if(this.wrap!==false)for(let i=0;i<this.r;i++){const s=i*(this.c+1),e=s+this.c;a.fromBufferAttribute(n,s);b.fromBufferAttribute(n,e);a.add(b).normalize();n.setXYZ(s,a.x,a.y,a.z);n.setXYZ(e,a.x,a.y,a.z)}
  }
}
// rounded 3-point path
function bend(A,B,C,u,o=V()){
  const k=.32; if(u<.5-k*.5)return o.lerpVectors(A,B,u*2); if(u>.5+k*.5)return o.lerpVectors(B,C,u*2-1);
  const p=V().lerpVectors(A,B,1-k),q=V().lerpVectors(B,C,k),s=(u-.5+k*.5)/k;
  return o.copy(p).multiplyScalar((1-s)**2).addScaledVector(B,2*s*(1-s)).addScaledVector(q,s*s);
}
const X=V(1,0,0);
function sweep(loft,A,B,C,rx,rz,refX){
  const P=V(),Q=V(),T=V(),N=V(),M=V();
  loft.set((v,a)=>{
    bend(A,B,C,v,P);bend(A,B,C,Math.min(1,v+.03),Q);bend(A,B,C,Math.max(0,v-.03),T);T.subVectors(Q,T).normalize();
    N.copy(refX).addScaledVector(T,-refX.dot(T)).normalize();M.crossVectors(T,N);
    return V().copy(P).addScaledVector(N,Math.cos(a)*rx(v,a)).addScaledVector(M,Math.sin(a)*rz(v,a));
  });
}
function ik(A,T,l1,l2,hint){ // two-bone IK; returns [mid,end]
  const d=V().subVectors(T,A);let L=d.length();const max=(l1+l2)*.995;if(L>max){d.multiplyScalar(max/L);L=max}
  const E=V().addVectors(A,d);d.normalize();const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  const n=V().copy(hint).addScaledVector(d,-hint.dot(d)).normalize();
  return [V().copy(A).addScaledVector(d,a).addScaledVector(n,h),E];
}
const lerpProf=(pr,v)=>{for(let i=1;i<pr.length;i++)if(v<=pr[i][0]){const k=(v-pr[i-1][0])/(pr[i][0]-pr[i-1][0]);return mix(pr[i-1][1],pr[i][1],k*k*(3-2*k))}return pr[pr.length-1][1]};

function headGeo(o){
  const R=56,C=72,pos=[],col=[],ix=[],sk=new THREE.Color(o.skin),c=new THREE.Color();
  for(let i=0;i<=R;i++)for(let j=0;j<=C;j++){
    const la=i/R*Math.PI,u=(j/C-.5)*Math.PI*2,lo=u-.55*Math.sin(u);
    let x=Math.sin(la)*Math.sin(lo)*.088,y=Math.cos(la)*.125,z=Math.sin(la)*Math.cos(lo)*(Math.cos(lo)>0?.098:.108);
    const f=ss(.0,.05,z),dn=clamp(-y/.125);
    x*=1-.30*dn*dn*(o.jaw||1); if(y>.02)x*=1+.03*Math.sin((y-.02)*30);
    z+=f*(.012*G(y+.1,.03)*G(x,.035));                       // chin
    z-=f*.016*G(Math.abs(x)-.034,.02)*G(y-.014,.017);        // sockets
    z+=f*.009*G(y-.042,.013)*G(x,.055);                      // brow
    z+=f*.007*G(Math.abs(x)-.048,.02)*G(y+.018,.018);        // cheekbone
    const ny=(y-.022)/-.056,np=ny<0?G(ny,.25)*.25:ny<1?.25+.75*ny:G(ny-1,.14);
    z+=f*o.nose*np*G(x,.0095+.006*clamp(ny));
    z+=f*.0035*G(Math.abs(x)-.013,.006)*G(y+.03,.009)*2;     // nostrils
    z+=f*.007*G(y+.062,.014)*G(x,.03);
    pos.push(x,y,z);
    c.copy(sk);const red=f*(.5*G(x,.016)*G(y+.03,.016)+.42*G(Math.abs(x)-.052,.02)*G(y+.03,.02));
    c.lerp(new THREE.Color(o.blush),red*.7);
    c.lerp(new THREE.Color(o.shade),f*.65*G(Math.abs(x)-.034,.022)*G(y-.004,.017));
    if(o.wrinkle)c.lerp(new THREE.Color(o.shade),f*.5*(G(y-.066,.003)+G(y-.078,.003))*G(x,.05));
    if(o.stubble){const s=ss(-.038,-.07,y)*ss(.09,.03,Math.abs(x)*.2)*(z>-.02?1:0);c.lerp(new THREE.Color(o.stubble),s*.5)}
    c.offsetHSL(0,0,(rnd(i*91+j%C)-.5)*.015);col.push(c.r,c.g,c.b);
  }
  for(let i=0;i<R;i++)for(let j=0;j<C;j++){const a=i*(C+1)+j,b=a+C+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
const strands=(a,b,n=70)=>tex(128,128,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<n*3;i++){g.strokeStyle=rnd(i)>.5?b:a;g.globalAlpha=.25+rnd(i+9)*.5;g.lineWidth=1+rnd(i+3)*1.6;const x=rnd(i+5)*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+6*(rnd(i+7)-.5),h*.3,x+14*(rnd(i+8)-.5),h*.6,x+8*(rnd(i+2)-.5),h);g.stroke()}g.globalAlpha=1});

export class Character{
  constructor(o){
    this.o=o;const g=this.g=new THREE.Group();this.g.rotation.order='YXZ';
    const sk=this.skin=mat(o.skin);
    this.torso=new Loft(26,28,o.torsoMat,g);
    this.arm=[0,1].map(()=>new Loft(16,14,o.sleeveMat,g));
    this.leg=[0,1].map(()=>new Loft(16,14,o.legMat,g));
    if(o.robe){this.skirt=new Loft(22,48,o.robeMat,g);this.shawl=new Loft(12,40,o.shawlMat,g);this.sash=new Loft(4,28,o.sashMat,g)}
    else{this.hood=mesh(new THREE.TorusGeometry(.085,.036,10,20),o.sleeveMat,0,0,0,g)}
    this.hand=[0,1].map(s=>this.mkHand(s,g));
    this.foot=[0,1].map(()=>{const f=new THREE.Group();g.add(f);
      const m=mesh(new THREE.SphereGeometry(1,14,10),o.robe?sk:mat(o.sock),0,-.012,.06,f);m.scale.set(.046,.042,.125);
      if(o.robe){const s=mat('#4a2d18');const so=mesh(new THREE.CylinderGeometry(1,1,1,16),s,0,-.052,.06,f);so.scale.set(.056,.016,.14);for(const z of[.04,.11]){const b=mesh(new THREE.TorusGeometry(.046,.008,6,14),s,0,-.018,z,f);b.scale.y=.86}}
      else for(const z of[.0]){const b=mesh(new THREE.CylinderGeometry(.05,.05,.03,12),mat('#e0662f'),0,.05,z,f)}
      return f});
    this.mkHead(g);
  }
  mkHand(s,p){
    const h=new THREE.Group();p.add(h);h.fingers=[];const S=s?1:-1; // palm points along +y, palm face +z
    const pm=mesh(new THREE.SphereGeometry(1,12,10),this.skin,0,.045,0,h);pm.scale.set(.04,.052,.02);
    mesh(new THREE.CapsuleGeometry(.024,.05,4,10),this.skin,0,-.01,0,h);
    for(let i=0;i<4;i++){const a=new THREE.Group();a.position.set((i-1.5)*.0185,.083-.004*Math.abs(i-1.3),0);h.add(a);
      const L=.032*(i==3?.78:1);mesh(new THREE.CapsuleGeometry(.0092,L,3,8),this.skin,0,L/2,0,a);
      const b=new THREE.Group();b.position.y=L+.006;a.add(b);mesh(new THREE.CapsuleGeometry(.0084,L*.9,3,8),this.skin,0,L/2,0,b);h.fingers.push([a,b,i])}
    const t=new THREE.Group();t.position.set(S*.032,.025,.006);h.add(t);mesh(new THREE.CapsuleGeometry(.0112,.042,3,8),this.skin,0,.026,0,t);h.thumb=t;h.S=S;
    return h;
  }
  mkHead(g){
    const o=this.o,h=this.head=new THREE.Group();g.add(h);h.scale.setScalar(1.1);h.rotation.order='YXZ';
    mesh(headGeo(o),new THREE.MeshLambertMaterial({vertexColors:true}),0,0,0,h);
    for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(1,10,8),this.skin,s*.088,.0,-.008,h);e.scale.set(.012,.03,.02);e.rotation.y=s*.4}
    const mkEye=red=>tex(128,64,(c,w,H)=>{c.fillStyle=red?'#f6cfc6':'#f4efe6';c.fillRect(0,0,w,H);if(red){c.strokeStyle='#d0443c';c.lineWidth=.8;for(let i=0;i<26;i++){const a=i*.24;c.beginPath();c.moveTo(w/4+Math.cos(a)*20,H/2+Math.sin(a)*20);c.lineTo(w/4+Math.cos(a+.1)*11,H/2+Math.sin(a+.1)*11);c.stroke()}}
      c.fillStyle='#1a120c';c.beginPath();c.arc(w/4,H/2,9,0,7);c.fill();c.fillStyle=o.iris;c.beginPath();c.arc(w/4,H/2,7.6,0,7);c.fill();c.fillStyle='#050303';c.beginPath();c.arc(w/4,H/2,red?4.6:3.6,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(w/4+3,H/2-3.4,1.8,0,7);c.fill()});
    this.eyeT=[mkEye(0),mkEye(1)];this.eyes=[];this.lids=[];this.brows=[];
    const lidM=mat(new THREE.Color(o.skin).lerp(new THREE.Color(o.shade),.35),null,{side:2});
    this.eyeM=new THREE.MeshLambertMaterial({map:this.eyeT[0],emissive:'#ffffff',emissiveMap:this.eyeT[0],emissiveIntensity:.18});
    for(const s of[-1,1]){
      const eg=new THREE.SphereGeometry(.0185,18,14);// iris centre u=.25 faces +z
      const e=mesh(eg,this.eyeM,s*.034,.012,.0745,h);e.castShadow=false;this.eyes.push(e);
      const mk=(dir)=>{const l=mesh(new THREE.SphereGeometry(.0202,16,8,0,Math.PI*2,0,Math.PI/2),lidM,s*.034,.012,.0745,h);l.castShadow=false;return l};
      this.lids.push([mk(1),mk(-1)]);
      const b=mesh(new THREE.CapsuleGeometry(.0062*(o.browW||1),.034,4,8),o.browMat,s*.036,.048,.1,h);b.rotation.z=Math.PI/2;b.scale.z=.6;this.brows.push(b)}
    // mouth: a texture-animated decal wrapped on the face, as the era did it
    this.mt=tex(128,64,()=>{});const mg=new THREE.PlaneGeometry(.076,.046,14,8),mp=mg.attributes.position;
    for(let i=0;i<mp.count;i++){const x=mp.getX(i);mp.setZ(i,-x*x*8)}mg.computeVertexNormals();
    this.mouth=mesh(mg,new THREE.MeshLambertMaterial({map:this.mt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),0,-.064,o.mz,h);this.mouth.castShadow=false;
    // hair & beard: param surfaces
    const surf=(R,C,m,fn)=>{const l=new Loft(R,C,m,h);l.wrap=false;l.set(fn);return l};
    if(o.robe){
      surf(20,56,o.hairMat,(v,a)=>{const lo=a,front=Math.cos(lo),hl=front>.25?mix(.02,.078,ss(.25,.8,front)):mix(-.2,.02,ss(-.45,.25,front));
        const y=mix(.139,hl,v),r=Math.sqrt(clamp(1-(Math.max(y,0)/.139)**2)),fl=1+.35*clamp(-y/.2),rip=1+.035*Math.sin(lo*17+v*3)*v+.02*Math.sin(lo*31);
        return V(Math.sin(lo)*.1*r*fl*rip,y,(Math.cos(lo)*.112*r-.004)*fl*rip)});
      const band=mesh(new THREE.TorusGeometry(.098,.0105,8,40),o.sashMat,0,.07,.0,h);band.rotation.x=Math.PI/2-.12;band.scale.set(.93,1.09,1.2);
      this.beard=new Loft(18,44,o.beardMat,h);this.beard.wrap=false;
      const mus=o.beardMat;for(const s of[-1,1]){const c=new THREE.CatmullRomCurve3([V(0,-.043,.112),V(s*.02,-.044,.109),V(s*.037,-.058,.095),V(s*.044,-.085,.085)]);const mg=new THREE.TubeGeometry(c,14,.0088,8);mesh(mg,mus,0,0,0,h)}
    }else{
      surf(16,48,o.beanieMat,(v,a)=>{const y=mix(.185,.052+.012*Math.cos(a),v),k=clamp((y-.04)/.145),r=Math.sqrt(clamp(1-k*k))*(1.02);return V(Math.sin(a)*.102*r,y-.0,Math.cos(a)*.113*r-.014*k-.004)});
      surf(8,48,o.cuffMat,(v,a)=>{const b=Math.sin(v*Math.PI)*.009+.004,rb=.0025*Math.sin(a*30);return V(Math.sin(a)*(.1+b+rb),mix(.088,.046,v)+.012*Math.cos(a),Math.cos(a)*(.112+b+rb)-.005)});
      surf(8,40,o.hairMat,(v,a)=>{const f=Math.cos(a),lo=mix(-.052,.022,ss(-.5,.15,f)),y=mix(.06,lo,v);return V(Math.sin(a)*(.0945-.006*v)*(f>.5?.8:1),y,Math.cos(a)*(.112-.01*v)*(f>.35?.72:1)-.004)});
      this.beard=new Loft(8,30,o.beardMat,h);this.beard.wrap=false;
      this.goat=true;
    }
    // sunglasses (deal-with-it wayfarers)
    const sg=this.shades=new THREE.Group();h.add(sg);const bk=new THREE.MeshPhongMaterial({color:'#08080c',specular:'#30304a',shininess:40});
    for(const s of[-1,1]){const l=mesh(new THREE.BoxGeometry(.062,.04,.008),bk,s*.036,.012,.113,sg);l.rotation.y=s*.22;const a=mesh(new THREE.BoxGeometry(.006,.01,.12),bk,s*.094,.024,.05,sg)}
    mesh(new THREE.BoxGeometry(.03,.009,.008),bk,0,.024,.118,sg);sg.visible=false;
  }
  drawMouth(open,smile,wide){
    const g=this.mt.g,w=128,h=64,cx=64,cy=30,o=this.o;g.clearRect(0,0,w,h);
    const W=26+smile*9+wide*4-open*3,H=open*21,c=smile*8;
    const top=()=>{g.moveTo(cx-W,cy-c);g.quadraticCurveTo(cx-W*.4,cy-3-H*.25+c*.35,cx,cy-1-H*.25+c*.5);g.quadraticCurveTo(cx+W*.4,cy-3-H*.25+c*.35,cx+W,cy-c)};
    g.lineJoin=g.lineCap='round';g.beginPath();top();g.quadraticCurveTo(cx,cy+c*1.5+H*2,cx-W,cy-c);
    g.strokeStyle=o.lip;g.lineWidth=8;g.stroke();
    if(open>.04){g.save();g.fillStyle='#2a0809';g.fill();g.clip();g.fillStyle='#b4494b';g.beginPath();g.ellipse(cx,cy+c*.6+H*.95,W*.55,H*.4,0,0,7);g.fill();g.fillStyle='#efe6d2';g.fillRect(cx-W*.66,cy-H*.3-4+c*.4,W*1.32,5+H*.16+3);g.restore()}
    else{g.beginPath();top();g.strokeStyle='#4a1a16';g.lineWidth=2.4;g.stroke()}
    this.mt.needsUpdate=true;
  }
  pose(p){
    const o=this.o,g=this.g;p={hip:.93,hipz:0,hipx:0,lean:0,side:0,twist:0,hy:0,hp:0,hr:0,open:0,smile:0,wide:0,brow:0,browA:0,lid:.12,ex:0,ey:0,knee:[0,0,1],gripL:.35,gripR:.35,y:0,puff:0,...p};
    g.position.set(p.x,p.y,p.z);g.rotation.set(0,p.yaw,0);
    const hip=V(p.hipx,p.hip,p.hipz),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(p.lean,p.twist*.7,p.side,'YXZ')),q2=new THREE.Quaternion().setFromEuler(new THREE.Euler(p.lean*1.25,p.twist,p.side*1.2,'YXZ'));
    const at=(x,y,z,a=q2)=>V(x,y,z).applyQuaternion(a);
    const mid=hip.clone().add(at(0,.22,0,q)),ch=mid.clone().add(at(0,.2,0)),nk=ch.clone().add(at(0,.15,.008));
    const br=1+p.puff*.12;
    const PX=[[0,.01],[.05,o.w*.9],[.25,o.w*.92],[.55,o.w*1.06],[.72,o.w*1.1],[.82,o.w*.86],[.89,.075],[.94,.052],[1,.05]],PZ=[[0,.01],[.05,o.d],[.25,o.d*1.02+o.belly],[.55,o.d*1.12*br],[.72,o.d*.98*br],[.82,.082],[.89,.062],[.94,.052],[1,.05]];
    const spine=(v,out)=>{const L=v*.66-.08;return L<.22?out.copy(hip).add(at(0,L,0,q)):L<.42?out.copy(mid).add(at(0,L-.22,0)):out.copy(ch).add(at(0,L-.42,(L-.42)*.05))};
    const P=V();
    this.torso.set((v,a)=>{spine(v,P);const zz=Math.sin(a);return V().copy(P).add(at(Math.cos(a)*lerpProf(PX,v),0,zz*lerpProf(PZ,v)*(zz>0?1:.95),v<.36?q:q2))});
    // arms
    const T=[p.handR,p.handL];this.wrist=[];
    for(const i of[0,1]){const s=i?1:-1,sh=ch.clone().add(at(s*(o.w*.86),.082,0));const el=V(s*(p.elbow??.7),-.8,-.35).applyQuaternion(q);
      const [e,w]=ik(sh,V(...T[i]),.285,.27,el);
      const sl=o.robe?(v)=>lerpProf([[0,.004],[.1,.066],[.2,.074],[.5,.062],[.8,.082],[1,.105]],v):(v)=>lerpProf([[0,.004],[.1,.064],[.2,.069],[.5,.054],[.9,.047],[.95,.036],[1,.04]],v);
      const dir=V().subVectors(w,e).normalize(),end=e.clone().addScaledVector(dir,o.robe?.225:.25);
      const ref=Math.abs(dir.y)>.9&&0?X:V(0,0,1).addScaledVector(X,.3);
      const drop=o.robe?1:0;
      sweep(this.arm[i],sh,e,end,sl,sl,ref);
      if(drop){const pa=this.arm[i].g.attributes.position;for(let r=9;r<16;r++)for(let j=0;j<=14;j++){const k=r*15+j,yy=pa.getY(k),dd=((r-8)/7)**2;const c=bend(sh,e,end,r/15).y;if(yy<c)pa.setY(k,yy-(c-yy)*dd*1.1)}this.arm[i].g.computeVertexNormals()}
      const h=this.hand[i],rot=(i?p.rotL:p.rotR);h.position.copy(w);
      const qd=new THREE.Quaternion();
      { // basis: y along hand dir, z = palm normal
        let y=rot?V(...rot.dir).normalize():dir.clone(),n=rot?V(...rot.palm):V(-s*.8,-.2,.35);n.addScaledVector(y,-n.dot(y)).normalize();const x=V().crossVectors(y,n);qd.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,n))}
      h.quaternion.copy(qd);const gr=i?p.gripL:p.gripR;for(const[a,b,f]of h.fingers){a.rotation.x=gr*1.35+.06*f*(1-gr);b.rotation.x=gr*1.6;a.rotation.z=(1.5-f)*.07*(1-gr)}
      h.thumb.rotation.set(gr*.7,0,-h.S*(.75-gr*.5));this.wrist.push(w)}
    // legs
    const F=[p.footR||[-.11,.075,0],p.footL||[.11,.075,0]],kn=[],an=[];
    for(const i of[0,1]){const s=i?1:-1,hj=hip.clone().add(V(s*.088,-.02,0));const[k,a]=ik(hj,V(...F[i]),.45,.45,V(p.knee[0]*s,p.knee[1],p.knee[2]));kn.push(k);an.push(a);
      const pr=o.robe?[[0,.07],[.5,.05],[1,.034]]:[[0,.098],[.25,.09],[.5,.068],[.85,.066],[1,.074]];const f=v=>lerpProf(pr,v);
      sweep(this.leg[i],hj,k,a,f,f,X);
      const ft=this.foot[i];ft.position.copy(a);ft.rotation.set((i?p.fpL:p.fpR)||0,s*(p.splay??.18),0)}
    if(o.robe){
      const K2=kn[0].clone().add(kn[1]).multiplyScalar(.5),A2=an[0].clone().add(an[1]).multiplyScalar(.5);const d=V().subVectors(A2,K2).normalize();A2.addScaledVector(d,.02);
      const kx=Math.abs(kn[1].x-kn[0].x)/2,ax=Math.abs(an[1].x-an[0].x)/2,kz=Math.abs(kn[1].z-kn[0].z)/2,az=Math.abs(an[1].z-an[0].z)/2,sw=p.sway||0;
      const fold=(v,a)=>1+v*(.055*Math.sin(a*9+sw*2)+.03*Math.sin(a*14+1+sw));
      const top=hip.clone().add(at(0,.06,0,q));
      sweep(this.skirt,top,K2,A2,(v,a)=>(v<.5?mix(o.w*.99,Math.max(.19,kx+.085),v*2):mix(Math.max(.19,kx+.085),Math.max(.235,ax+.11),v*2-1))*fold(v,a),(v,a)=>(v<.5?mix(o.d*1.06,Math.max(.14,kz+.095),v*2):mix(Math.max(.14,kz+.095),Math.max(.19,az+.13),v*2-1))*fold(v,a),X);
      const sp=[[0,.07],[.25,o.w*.98],[.5,o.w*1.4],[1,o.w*1.5]],sz=[[0,.072],[.25,.115],[.5,.162],[1,.185]];
      this.shawl.set((v,a)=>{const y=.175-v*.235-(Math.sin(a)>0?.1*v*Math.sin(a):.24*v*-Math.sin(a)),r=1+.03*Math.sin(a*11)*v;return ch.clone().add(at(Math.cos(a)*lerpProf(sp,v)*r,y,Math.sin(a)*lerpProf(sz,v)*r))});
      this.sash.set((v,a)=>hip.clone().add(at(Math.cos(a)*(o.w*1.0+.012),.035+v*.075,Math.sin(a)*(o.d*1.12+.012),q)));
    }else{this.hood.position.copy(nk).add(at(0,-.035,-.03));this.hood.quaternion.copy(q2).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2+.35,0,0)));this.hood.scale.set(1.05,1.15,1)}
    // head
    const h=this.head;h.position.copy(nk).add(at(0,.135,.022));h.rotation.set(p.hp,p.hy+p.twist*.4,p.hr);
    this.eyes.forEach((e,i)=>e.rotation.set(-p.ey,p.ex,0));
    const b=clamp(p.lid);this.lids.forEach(([u,l])=>{u.rotation.x=mix(-.55,1.42,b);l.rotation.x=Math.PI-mix(-.35,-.0,b)-.12-(p.smile>.5?-.2:0)});
    this.brows.forEach((m,i)=>{const s=i?1:-1;m.position.y=.047+p.brow*.013+(i?p.brow2||0:0)*.012;m.rotation.z=Math.PI/2+s*(-.1-p.browA*.42);m.position.z=.0985-p.brow*.003});
    this.eyeM.map=this.eyeM.emissiveMap=this.eyeT[p.red?1:0];
    this.drawMouth(clamp(p.open),p.smile,p.wide);
    this.shades.visible=(p.shades??0)>0;this.shades.position.y=(1-(p.shades??0))*.45;
    const jo=clamp(p.open)*.016;
    if(this.goat)this.beard.set((v,a)=>{const u=a/Math.PI-1,an=u*.5;return V(Math.sin(an)*(.062-.02*v),mix(-.089,-.128,v)-jo+(Math.abs(u)**2)*.012,Math.cos(an)*(.107-.018*v)+.004*Math.sin(v*3)-.001)});
    else this.beard.set((v,a)=>{const u=a/Math.PI-1,an=u*1.72,au=Math.abs(u),y0=mix(-.088,.022,ss(.16,.75,au)),y1=-.29+.2*au**1.6,rp=1+.045*Math.sin(u*30+v*4)*Math.sin(Math.min(1,v*2)*1.57)+.02*Math.sin(u*57);
      const th=1+.2*Math.sin(clamp(v*1.6)*Math.PI*.5)-1.0*v**2.6,j=1-.3*clamp(-y0/.125);
      return V(Math.sin(an)*.093*j*th*rp,mix(y0,y1,v)-jo*(1-au)*1.2+(Math.sin((p.sway||0)+v*2)*.004*v),Math.cos(an)*.107*th*rp+(.012-.03*v)*(1-au)+v*.012)});
    g.updateMatrixWorld(true);
  }
  mouthW(){return this.head.localToWorld(V(0,-.062,.12))}
  local(v){return this.g.worldToLocal(v.clone())}
}

export function makeHosea(){
  const weave=(a,b)=>(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=b;g.globalAlpha=.18;for(let i=0;i<w;i+=3)g.fillRect(i,0,1,h);for(let i=0;i<h;i+=3)g.fillRect(0,i,w,1);g.globalAlpha=1;noise(g,w,h,34)};
  const robe=tex(128,128,(g,w,h)=>{weave('#cbb48c','#7d6440')(g,w,h);g.fillStyle='rgba(90,60,30,.35)';for(let i=0;i<40;i++)g.fillRect(rnd(i)*w,h*.0+rnd(i+50)*22,8+rnd(i+4)*20,2+rnd(i+6)*6);g.fillStyle='#6e2f22';g.fillRect(0,16,w,5);g.fillRect(0,25,w,2)}); // hem at v=1 -> canvas top
  const top=tex(128,128,(g,w,h)=>{weave('#cbb48c','#7d6440')(g,w,h);g.fillStyle='#a08560';g.fillRect(30,0,4,h)});
  const sh=tex(256,128,(g,w,h)=>{weave('#5b2a22','#200c0a')(g,w,h);for(let i=0;i<16;i++){g.fillStyle=['#d3a24a','#1f3b52','#e4d2a8','#1f3b52'][i%4];g.fillRect(i*16+4,0,i%4==2?2:5,h)}g.fillStyle='#d3a24a';g.fillRect(0,6,w,5);for(let i=0;i<w;i+=5)g.fillRect(i,0,2,6);noise(g,w,h,26)});
  const m=(t,o)=>mat('#ffffff',t,o);
  return new Character({robe:true,skin:'#b57b51',blush:'#a5523a',shade:'#6b3d25',iris:'#6d4a1c',lip:'#8c4a3a',nose:.040,mz:.1105,wrinkle:true,w:.185,d:.12,belly:.004,browW:1.5,
    torsoMat:m(top),sleeveMat:m(top.clone()),legMat:mat('#b57b51'),robeMat:m(robe),shawlMat:m(sh),sashMat:mat('#8c3b25'),
    hairMat:m(strands('#5a4a3c','#a59683')),beardMat:m(strands('#7d6e60','#d8cebf')),browMat:mat('#6a5a4a')});
}
export function makeDude(){
  const hood=tex(128,128,(g,w,h)=>{g.fillStyle='#5a3f8f';g.fillRect(0,0,w,h);noise(g,w,h,26);
    g.save();g.translate(32,60);g.scale(-1,1);g.fillStyle='#f2c33c';g.beginPath();g.arc(0,0,13,0,7);g.fill();g.fillStyle='#5a3f8f';g.fillRect(-7,-6,3,6);g.fillRect(4,-6,3,6);g.beginPath();g.arc(0,1,7,0,Math.PI);g.fill();g.restore();
    g.fillStyle='#3c2866';g.fillRect(0,h-9,w,9)});
  const slv=tex(64,64,(g,w,h)=>{g.fillStyle='#5a3f8f';g.fillRect(0,0,w,h);noise(g,w,h,26)});
  const jean=tex(64,64,(g,w,h)=>{g.fillStyle='#3a5a86';g.fillRect(0,0,w,h);g.fillStyle='rgba(190,210,235,.28)';g.fillRect(10,24,26,16);noise(g,w,h,40)});
  const bn=tex(128,64,(g,w,h)=>{g.fillStyle='#2f7d5b';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<w;i+=4)g.fillRect(i,0,2,h);noise(g,w,h,20)});
  const m=t=>mat('#ffffff',t);
  return new Character({skin:'#d9a27c',blush:'#c9664d',shade:'#94593e',iris:'#3f6b52',lip:'#b3665a',nose:.030,mz:.112,stubble:'#6b4a38',w:.19,d:.125,belly:.028,sock:'#e9e4d8',browW:1.15,
    torsoMat:m(hood),sleeveMat:m(slv),legMat:m(jean),beanieMat:m(bn),cuffMat:m(bn),hairMat:m(strands('#3b2417','#70482c')),beardMat:m(strands('#4b2f1f','#7a5136')),browMat:mat('#3b2417')});
}
