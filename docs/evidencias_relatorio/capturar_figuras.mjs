import {writeFile} from 'node:fs/promises';
const ws=new WebSocket('ws://127.0.0.1:9222/session');
await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
let id=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(p.has(m.id)){const [r,j]=p.get(m.id);p.delete(m.id);m.type==='error'?j(Error(JSON.stringify(m))):r(m.result);}};
const call=(method,params={})=>new Promise((r,j)=>{p.set(++id,[r,j]);ws.send(JSON.stringify({id,method,params}));});
await call('session.new',{capabilities:{}});const {contexts}=await call('browsingContext.getTree');const context=contexts[0].context;
await call('browsingContext.setViewport',{context,viewport:{width:1280,height:1100},devicePixelRatio:1});
await call('browsingContext.navigate',{context,url:'http://127.0.0.1:8876',wait:'complete'});
const evaluate=async expression=>{const r=await call('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(JSON.stringify(r));return r.result;};
async function capture(mass,q,path,origin){
 console.log(await evaluate(`(async()=>{const pause=ms=>new Promise(r=>setTimeout(r,ms));while(document.getElementById('connection').textContent!=='Simulador local ativo')await pause(30);document.querySelector('[data-mass="${mass}"]').click();while(document.getElementById('quantity').textContent!=='${q}'||document.getElementById('stability').textContent!=='Leitura estável')await pause(30);if(document.documentElement.dataset.theme!=='light')document.getElementById('theme-toggle').click();await pause(200);return JSON.stringify({mass:document.getElementById('mass').value,quantity:document.getElementById('quantity').textContent,theme:document.documentElement.dataset.theme});})()`));
 const image=await call('browsingContext.captureScreenshot',{context,origin});await writeFile(path,Buffer.from(image.data,'base64'));
}
await capture(1200,220,'docs/figuras_relatorio/dashboard-normal.png','document');
await call('browsingContext.setViewport',{context,viewport:{width:1280,height:810},devicePixelRatio:1});
await capture(275,35,'docs/figuras_relatorio/dashboard-baixo.png','viewport');
await call('session.end');ws.close();
