// These illustrations have their own SVG timeline. Nothing here dispatches
// pointer events or updates the reader's working drawing.
import {signParts,legShape} from './cow-study.js';
import {frontLegStroke} from './prologue-art.js';
import {state} from './state.js';

const cue='<circle r="13" fill="#ffe5b92e" stroke="#ffe1ab" stroke-width="1.4"/><circle r="4" fill="#fff2d7" stroke="none"/>';
const time='dur="3.6s" keyTimes="0;.15;.77;1" repeatCount="indefinite"';
const motion=(from,to,type='translate')=>`<animateTransform attributeName="transform" type="${type}" values="${from};${from};${to};${to}" ${time}/>`;
const ink=(name,a,b)=>`<animate attributeName="${name}" values="${a};${a};${b};${b}" ${time}/>`;
const tube='stroke="url(#guide-glass)" fill="none" stroke-width="19" stroke-linecap="round"';
const dashes='fill="none" stroke="#b3aaba" stroke-width="2" stroke-dasharray="6 6"';
function gasExample(){
  const slide=`<path d="M116 94H304" ${tube}/>${[1,-1].map(side=>`<g transform="translate(${side===1?116:304} 94) scale(${side} 1)"><g>${motion('-58 0','0 0')}<path d="M-16 0H20" stroke="#deb282" stroke-width="14"/>${cue}</g></g>`).join('')}`;
  const handle=state.seal===1
    ? `<path d="M210 56V158" ${dashes}/><g>${motion('210 98','210 166')}<path d="M0 -68V0" stroke="#989aab" stroke-width="7"/><path d="M-34 0H34" stroke="#ffcd88" stroke-width="12"/>${cue}</g><path d="M210 35V80" ${tube}/>`
    : `<g transform="translate(210 115)"><circle r="42" fill="#202332" stroke="#c7b5a7" stroke-width="6"/><g>${motion(0,90,'rotate')}<path d="M0 0V-34" stroke="#80ddec" stroke-width="14" stroke-linecap="round"/><g transform="translate(0 -34)">${cue}</g></g></g>`;
  return [
    ['推入电极','按住任一金色接头，朝玻璃管中心推。两端接合后再松手。',slide],
    ['抽走空气','按住金色横杆，沿箭头向下拉到底，再松手。',handle],
    ['充入气体','按住蓝色阀柄的顶端，沿圆弧从十二点转到三点方向。',handle]
  ][state.seal];
}
function example(i){
  if(i===0){
    const ratio=(state.legs-30)/65;
    const scale=144/(59+206*(.53+.60*ratio));
    const leg=legShape('M710 487 '+frontLegStroke,ratio).replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g,(_,x,y)=>
      (179+(x-697)*scale)+' '+(28+(y-487)*scale));
    return ['沿线描画','按住笔尖，沿虚线绕过牛蹄，画到另一端。中途松手可以从笔尖接着画。',
      `<path d="${leg}" ${dashes}/><path d="${leg}" pathLength="1" stroke-dasharray="1" stroke="#fff0ce" stroke-width="3" fill="none">${ink('stroke-dashoffset',1,0)}</path>
      <g><animateMotion path="${leg}" calcMode="linear" keyPoints="0;0;1;1" ${time}/><image href="./assets/workshop/pencil.webp" x="-8" width="16" height="108" transform="rotate(-101)"/>${cue}</g>`];
  }
  if(i===1)return ['移动喷灯','握住喷灯，从右边的刻痕向左扫过，直到两道刻痕之间都变成橙红色。',
    `<path d="M45 45H375" ${tube}/><path d="M312 45H108" stroke="#ff995e" stroke-width="17" pathLength="1" stroke-dasharray="1">${ink('stroke-dashoffset',1,0)}</path>
     <path d="M108 18v10m204-10v10" stroke="#f7d8af" stroke-width="2"/>
     <g>${motion('312 45','108 45')}<path d="M0 -6Q-9 27 8 38Q19 25 0 -6" fill="#ffd28b"/><g transform="translate(9 35) rotate(-14)"><image href="./assets/workshop/torch.webp" x="-10" width="28" height="104"/><g transform="translate(5 48)">${cue}</g></g></g>`];
  if(i===2){
    const target='M75 49H210Q238 49 238 77L238 158';
    return ['弯出转角','抓住玻璃管末端，顺着弧线向下拖。与虚线末端的圆环重合后松手。',
      `<path d="${target}" ${dashes}/><circle cx="238" cy="158" r="15" fill="none" stroke="#ffd296"/>
      <path ${tube}>${ink('d','M75 49H210Q224 49 238 49L319 49',target)}</path><g>${motion('319 49','238 158')}${cue}</g>`];
  }
  if(i===3)return gasExample();
  if(i===4)return ['接通电源','轻点一次「接通电源」，观察光怎样沿着玻璃管流动。',
    `<path d="M50 47H370" ${tube}/><path d="M50 47H370" pathLength="1" stroke-dasharray="1" stroke-width="15" stroke-linecap="round" stroke="#ffe9b1" style="filter:drop-shadow(0 0 10px #fc6b8a)">${ink('stroke-dashoffset',1,0)}</path>
    <rect x="150" y="108" width="120" height="44" rx="7" stroke="#c9bca5" fill="none"/><text x="210" y="136" fill="#eee2c7" text-anchor="middle">接通电源</text>
    <g transform="translate(252 137)"><g>${ink('opacity',1,0)}${cue}</g></g>`];
  const parts=signParts((state.legs-30)/65), j=parts.findIndex((_,i)=>!state.modules.includes(i));
  return ['对准底板','按住'+['牛形轮廓','英文店名','中文店名'][j]+'，拖到右侧相同的虚线轮廓上，贴合后松手。',
   `<g fill="none" stroke-width="9"><g transform="translate(217 15) scale(.19)" stroke="#a29bac" stroke-dasharray="16 14">${parts.join('')}</g>
    <g stroke="#ffe4b5">${motion('14 15','217 15')}<g transform="scale(.19)">${parts[j]}</g><g transform="translate(89 ${[43,64,87][j]})">${cue}</g></g></g>`];
}

export function workshopDemo(i){
  const [title,description,art]=example(i);
  return `<span class="technical-label">操作演示　／　0${i+1}</span><h2 id="dialog-title">${title}</h2>
    <svg class="demo-art" viewBox="0 0 420 195" aria-hidden="true">
      <defs><linearGradient id="guide-glass" gradientUnits="userSpaceOnUse" x1="0" y1="36" x2="0" y2="55">
        <stop stop-color="#b2c7d4"/><stop offset=".22" stop-color="#6a7794"/><stop offset=".58" stop-color="#393d57"/><stop offset="1" stop-color="#9990a1"/>
      </linearGradient></defs>${art}
    </svg><p>${description}</p><button type="button" class="demo-close">回到操作区</button>`;
}
