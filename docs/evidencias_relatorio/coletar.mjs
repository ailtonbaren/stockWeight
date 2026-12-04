import {writeFile} from 'node:fs/promises';
const ws = new WebSocket('ws://127.0.0.1:9222/session');
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
let id=0; const pending=new Map();
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const {resolve,reject,timer}=pending.get(m.id);clearTimeout(timer);pending.delete(m.id);m.type==='error'?reject(new Error(JSON.stringify(m))):resolve(m.result);}});
const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>{pending.delete(n);reject(new Error('Timeout '+method));},55000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}));});
await call('session.new',{capabilities:{}});
const tree=await call('browsingContext.getTree',{});
const context=tree.contexts[0].context;
await call('browsingContext.setViewport',{context,viewport:{width:1280,height:1100},devicePixelRatio:1});
await call('browsingContext.navigate',{context,url:'http://127.0.0.1:8876',wait:'complete'});
async function evaluate(expression){const r=await call('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw new Error(JSON.stringify(r));return r.result;}
const setup=await evaluate(`(async()=>{
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const post=async(path,body)=>{const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw Error(JSON.stringify(j));return j;};
 const wait=async(q)=>{const end=performance.now()+6000;while(performance.now()<end){const s=await(await fetch('/api/state')).json();if(s.telemetry?.stable&&(q===undefined||s.telemetry.quantity===q))return s;await pause(20);}throw Error('stable timeout');};
 await post('/api/simulation',{mass_g:100,fault:false,connected:true});await wait();
 await post('/api/command',{command:'unit',value:5});await post('/api/command',{command:'minimum',value:50});await post('/api/command',{command:'tare'});await wait(0);
 window.reportPost=post;window.reportWait=wait;window.reportPause=pause;
 return JSON.stringify({mode:'local_simulator',date:new Date().toISOString(),userAgent:navigator.userAgent,viewport:[innerWidth,innerHeight]});
})()`);
console.log('SETUP',setup.value);
const measured=await evaluate(`(async()=>{
 const rows=[];
 for(let i=0;i<10;i++){
  const mass=i%2?275:1100,expected=i%2?35:200;
  const start=performance.now();await reportPost('/api/simulation',{mass_g:mass});
  const state=await reportWait(expected);const apiMs=performance.now()-start;
  const end=performance.now()+6000;while(performance.now()<end){if(document.getElementById('quantity').textContent===String(expected)&&document.getElementById('stability').textContent==='Leitura estável')break;await reportPause(20);}
  if(document.getElementById('quantity').textContent!==String(expected))throw Error('UI timeout');
  rows.push({trial:i+1,mass_g:mass,quantity:expected,stable_api_ms:apiMs,visible_ms:performance.now()-start,net_g:state.telemetry.net_g});
 }
 return JSON.stringify({rows,mode:'local_simulator',method:'POST start to first stable API reading (poll 20 ms) and existing UI rendering (poll ~500 ms); no MQTT',completed_at:new Date().toISOString()});
})()`);
const output=JSON.parse(measured.value);
output.environment=JSON.parse(setup.value);
await writeFile('docs/evidencias_relatorio/tempos_locais.json',JSON.stringify(output,null,2)+'\n');
console.log('MEASURED',JSON.stringify(output.rows));
await evaluate(`(async()=>{await reportPost('/api/simulation',{mass_g:1200});await reportWait(220);while(document.getElementById('quantity').textContent!=='220')await reportPause(30);document.getElementById('theme-toggle').click();await reportPause(100);return document.documentElement.dataset.theme;})()`);
const normal=await call('browsingContext.captureScreenshot',{context,origin:'document'});
await writeFile('docs/figuras_relatorio/dashboard-normal.png',Buffer.from(normal.data,'base64'));
await evaluate(`(async()=>{await reportPost('/api/simulation',{mass_g:275});await reportWait(35);while(document.getElementById('quantity').textContent!=='35')await reportPause(30);return document.getElementById('stock-status').textContent;})()`);
const low=await call('browsingContext.captureScreenshot',{context,origin:'document'});
await writeFile('docs/figuras_relatorio/dashboard-baixo.png',Buffer.from(low.data,'base64'));
const state=await evaluate(`(async()=>JSON.stringify(await(await fetch('/api/state')).json()))()`);
await writeFile('docs/evidencias_relatorio/estado_capturado.json',state.value+'\n');
console.log('SCREENSHOTS saved');
await call('session.end');ws.close();
