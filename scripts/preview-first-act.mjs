// Rebuild the established file:// preview. Load the existing full-site modules
// only when the reader follows the completed drawing into the workshop.
import fs from 'node:fs';
import {introScene} from '../src/scenes.js';
import {firstAct} from '../src/first-act.js';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read=p=>fs.readFileSync(p,'utf8');
const asset=p=>'data:'+({webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',ttf:'font/ttf',wav:'audio/wav'}[p.split('.').pop()])+';base64,'+fs.readFileSync('public/assets/'+p).toString('base64');
const css=['prologue','first-act'].map(s=>read('src/'+s+'.css')).join('\n').replace(/\.\.\/assets\/([^']+)/g,(_,p)=>asset(p));
const page=(introScene()+firstAct()).replace(/(src|href)="\.\/assets\/([^"]+)"/g,(_,attr,p)=>attr+'="'+asset(p)+'"');
const imports={};
function pack(name){
  if(imports['wl/'+name])return;
  const code=read('src/'+name).replace(/from '\.\/([^']+\.js)'/g,(_,dep)=>{pack(dep);return "from 'wl/"+dep+"'"})
    .replaceAll('./assets/workshop/glass-surface.webp',()=>asset('workshop/glass-surface.webp'))
    .replaceAll('./assets/audio/graphite.wav',()=>asset('audio/graphite.wav'))
    .replaceAll('./assets/','../dist/assets/');
  imports['wl/'+name]='data:text/javascript;base64,'+Buffer.from(code).toString('base64');
}
pack('app.js');
const launch=`if(new URLSearchParams(location.search).has('workshop')){
  document.body.innerHTML='<div id="app"></div>';
  for(const name of ['style','art-direction','prologue','first-act','afterglow']){
    const el=document.createElement('link');el.rel='stylesheet';el.href='../dist/src/'+name+'.css';
    await new Promise((ok,fail)=>{el.onload=ok;el.onerror=fail;document.head.append(el)});
  }
  const {state,save}=await import('wl/state.js');
  const legs=Number(new URLSearchParams(location.search).get('legs'));
  if(legs>=30 && legs<=95){state.legs=legs;state.design=true;state.enteredWorkshop=true;save()}
  await import('wl/app.js');
}else{
  (await import('wl/first-act-camera.js')).startFirstActCamera();
  await (await import('wl/prologue-camera.js')).startPrologueCamera();
}`;
fs.writeFileSync('outputs/writing-with-light-prologue-double-exposure.html',`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>认得｜一块霓虹招牌的诞生与城市记忆</title><style>:root{--gutter:clamp(16px,4.15vw,74px);color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#100e1b}a{color:inherit}${css}</style><script type="importmap">${JSON.stringify({imports})}</script></head><body><main>${page}</main><script type="module">${launch}</script></body></html>`);
