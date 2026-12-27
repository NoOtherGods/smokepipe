// node render.mjs sheet out.jpg t1,t2,...   |   node render.mjs video out.mp4 t0 t1
import {createRequire} from 'module';import {spawn} from 'child_process';const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,,mode,out,a,b2]=process.argv,port=8100+process.pid%1800;
const s=spawn('python3',['-m','http.server',port],{stdio:'ignore',cwd:import.meta.dirname});await new Promise(r=>setTimeout(r,800));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.split('\n')[1]));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,400)));
await p.goto(`http://localhost:${port}/index.html?render`);await p.waitForFunction('window.ok',{timeout:60000});
const ff=(args)=>{const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg',...args],{stdio:['pipe','inherit','inherit']});return f};
const T0=Date.now();let n=0;
if(mode=='sheet'){const ts=a.split(',').map(Number),f=ff(['-r','1','-i','-','-vf',`scale=640:-1,tile=3x${Math.ceil(ts.length/3)}`,'-frames:v','1',out]);for(const t of ts){f.stdin.write(Buffer.from(await p.evaluate(t=>grab(t,.85),t),'base64'));n++}f.stdin.end();await new Promise(r=>f.on('close',r))}
else{const i0=Math.round(a*30),i1=Math.round(b2*30),f=ff(['-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-threads','1',out]);for(let i=i0;i<i1;i++){if(!f.stdin.write(Buffer.from(await p.evaluate(t=>grab(t),i/30),'base64')))await new Promise(r=>f.stdin.once('drain',r));n++}f.stdin.end();await new Promise(r=>f.on('close',r))}
console.log(out,n,'frames',((Date.now()-T0)/n).toFixed(0),'ms/frame');await b.close();s.kill();
