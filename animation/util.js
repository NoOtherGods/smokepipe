import * as THREE from 'three';
export {THREE};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k;
export const G=(x,s)=>Math.exp(-(x*x)/(s*s));
// eased keyframes: [[time,value],...], value = number or array
export function K(t,ks){
  if(t<=ks[0][0])return ks[0][1];
  for(let i=1;i<ks.length;i++)if(t<ks[i][0])return mix(ks[i-1][1],ks[i][1],ss(ks[i-1][0],ks[i][0],t));
  return ks[ks.length-1][1];
}
export const win=(t,a,b,f=.3)=>ss(a-f/2,a+f/2,t)*(1-ss(b-f/2,b+f/2,t)); // soft window
export const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const wob=(t,s=0)=>Math.sin(t*1.3+s)*.5+Math.sin(t*2.17+s*2.3)*.3+Math.sin(t*3.7+s*1.7)*.2;
export function tex(w,h,draw,rep){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
  if(rep)t.repeat.set(...rep);t.canvas=c;t.g=g;return t;
}
export function noise(g,w,h,a,n=0){ // grain, the PS2 way to fake detail
  const d=g.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const k=(rnd(i*.37+n)-.5)*a;d.data[i]+=k;d.data[i+1]+=k;d.data[i+2]+=k}g.putImageData(d,0,0);
}
export const mat=(color,map,o={})=>new THREE.MeshLambertMaterial({color,map,...o});
export function mesh(geo,m,x=0,y=0,z=0,parent){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent&&parent.add(o);return o}
export const box=(w,h,d,m,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
