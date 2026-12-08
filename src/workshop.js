import {clamp, state, save} from './state.js';
import {cowOutline} from './prologue-art.js';
import {legShape, signParts} from './cow-study.js';

const boards = [
  ['绘制纸样','把线条变成灯管','沿牛形轮廓描线。工匠把设计放大成与成品等大的纸样，在转角处标出弯管位置。','M-4 131H1074Q1104 131 1104 161V769'],
  ['局部加热','让玻璃软下来','拿起喷灯，让火焰扫过两道刻痕之间的管壁。','M1104 -1V162Q1104 192 1074 192H211Q181 192 181 222V769'],
  ['弯折灯管','一根玻璃管，一双手','向下拖动玻璃管末端，让软化的转角贴合虚线纸样。','M181 -1V515Q181 545 211 545H443Q473 545 473 575V769'],
  ['封装、抽气与充气','走进灯管内部','先封接两端电极，从排气口抽走空气，再充入低压气体。','M473 -1V240Q473 270 503 270H1134Q1164 270 1164 300V769'],
  ['灯管试亮','光从哪里来？','接通电源，观察填充气体放电时，这段玻璃管怎样亮起来。','M1164 -1V418Q1164 448 1134 448H251Q221 448 221 478V769'],
  ['招牌组装','让每一笔光各归其位','把牛形、中英文店名分别拖到虚线底板上。装好后，去街头点亮整块招牌。','M221 -1V150Q221 180 251 180H598'],
];
const glass = (d,cls='') => `<g class="glass ${cls}"><path d="${d}" class="wall"/><path d="${d}" class="bore"/><path d="${d}" class="shine"/></g>`;
const labels=['牛形轮廓','英文店名','中文店名'];
const positions=[[465,180,.35],[635,560,.42],[1030,510,.42]];
const target=[745,219,.54];
function pose([x,y,k]){return `translate(${x} ${y}) scale(${k})`;}
function stageArt(i) {
  switch(i){
    case 0:return '<g transform="translate(530 185) scale(.55)" class="pattern"><path class="template"/><path class="tracing" pathLength="1"/><path class="trace-hit grab"/><g class="pen"><path d="m0 0 5-23 44-53 9 8-45 54Z"/><path d="m0 0 6-11 5 5Z" fill="#424047"/></g><g class="measure"><path d="M55 845H950m-895-9v18m895-18v18M615 752l60 46h125"/><text x="430" y="891">整体宽约 450 cm</text><text x="669" y="785">弯折位置</text></g></g>';
    case 1:return '<path class="heat-zone" d="M790 192H370"/><circle class="heated" r="49" cy="192" cx="765" fill="url(#heat-wash)"/><path class="tick" d="M370 170v44m420-44v44"/><g class="torch grab" transform="translate(790 192)"><rect x="-36" y="-26" width="100" height="180" fill="transparent"/><path d="M0 0Q-8 41 20 70Q31 41 0 0" fill="#f89966"/><path d="M12 29Q11 56 21 69Q24 54 12 29" fill="#badfff"/><path d="m19 69 9-4 14 38-13 5Z" fill="#8b93a0"/><rect x="26" y="104" width="36" height="71" rx="8" fill="#555764" stroke="#c5b7a5"/></g>';
    case 2:return '<path class="bend-target" d="M181 -1V515Q181 545 211 545H443Q473 545 473 575V769"/>'+glass('','bend-glass')+'<g class="bend-end grab"><circle r="42" fill="transparent"/><circle r="8" fill="#fff4ce"/></g>';
    case 3:return '<g class="cutaway"><rect x="473" y="230" width="615" height="80" rx="40"/><g class="particles"></g><path class="electrodes" d="M478 270h40m-3-19v38m565-19h-40m4-19v38"/></g>';
    case 4:return '<path class="test-glow" pathLength="1" d="'+boards[i][3]+'"/><path class="test-light" pathLength="1" d="'+boards[i][3]+'"/>';
    default:return '<g class="assembly"></g>';
  }
}
function controls(i){
  return [
    '<button data-action="assist">辅助描线</button>',
    '<button data-action="assist">辅助加热</button>',
    '<button data-action="assist">辅助弯折</button><button data-dialog="bend">为什么需要吹气？</button>',
    '<button data-action="gas"></button>',
    '<button data-action="power"></button>',
    '<button data-action="install"></button><button data-dialog="assembly">工匠手札</button>'
  ][i];
}

export class WorkshopScene {
  constructor(section,audio,navigate){
    this.section=section;
    this.audio=audio;
    this.navigate=navigate;
    section.className='craft';
    section.innerHTML=boards.map(([label,title,body,path],i)=>`<article class="craft-board board-${i}" id="craft-${i+1}" aria-label="${label}">
      <svg class="craft-art" viewBox="0 0 1366 768" preserveAspectRatio="none" aria-label="${label}操作区">
        ${i===1?'<defs><radialGradient id="heat-wash"><stop stop-color="#ffb26f"/><stop offset=".42" stop-color="#ff6638" stop-opacity=".7"/><stop offset="1" stop-color="#ff6638" stop-opacity="0"/></radialGradient><clipPath id="glass-heat"><rect x="205" y="186" width="865" height="12" rx="6"/></clipPath></defs>':''}
        ${i===2?'':glass(path,'route')}${stageArt(i)}
      </svg><div class="craft-label">第二幕　／　一双手　 <b>0${i+1}</b>　${label}</div>
      <div class="craft-copy"><h2>${title}</h2><p>${body}</p><p class="feedback" role="status"></p><div class="craft-tools">${controls(i)}<button data-action="next">${i===5?'前往街道':'下一道工序'} →</button></div></div></article>`).join('');
    this.panels=[...section.querySelectorAll('article')];
    this.panels.forEach((el,i)=>{
      el.addEventListener('click',e=>{
        const action=e.target.closest('button')?.dataset.action;
        if(action)this.action(i,action);
      });
      const svg=el.querySelector('svg');
      svg.addEventListener('pointerdown',e=>this.start(e,i));
      svg.addEventListener('pointermove',e=>this.move(e));
      svg.addEventListener('pointerup',e=>this.release(e,true));
      svg.addEventListener('lostpointercapture',e=>this.release(e,false));
    });
    this.refreshDesign();
    this.panels.forEach((_,i)=>this.render(i));
  }
  refreshDesign(){
    const amount=state.design?(state.legs-30)/65:(1-.53)/.60;
    const shape=legShape(cowOutline,amount);
    this.panels[0].querySelectorAll('.template,.tracing,.trace-hit').forEach(p=>p.setAttribute('d',shape));
    this.parts=signParts(amount);
    const street=document.querySelector('.install-sign');
    if(street)street.innerHTML='<svg viewBox="35 45 940 775" class="finished-sign">'+this.parts.map((part,j)=>`<g class="sign-part part-${j}">${part}</g>`).join('')+'</svg>';
    this.render(0);this.render(5);
  }
  render(i){
    const el=this.panels[i], q=sel=>el.querySelector(sel);
    let caption='';
    if(i===0){
      const path=q('.tracing');
      path.style.strokeDasharray=state.trace+' 2';
      const p=path.getPointAtLength(path.getTotalLength()*state.trace);
      q('.pen').setAttribute('transform',`translate(${p.x} ${p.y})`);
      q('.measure').style.opacity=Number(state.trace===1);
      caption=state.trace===1?'纸样已描好。':'';
    }else if(i===1){
      const x=this.torchX??790-420*state.heat;
      q('.torch').setAttribute('transform',`translate(${x} ${this.torchY??192})`);
      q('.heated').setAttribute('cx',x);
      q('.heated').style.opacity=Number(state.heat>0 && Math.abs((this.torchY??192)-192)<24);
      caption=state.heat===1?'玻璃已软化，可以弯折。':'';
    }else if(i===2){
      const angle=state.bend*Math.PI/2;
      const x=443+30*Math.sin(angle),y=545+30*(1-Math.cos(angle));
      const end=[x+195*Math.cos(angle),y+195*Math.sin(angle)];
      const d=`M181 -1V515Q181 545 211 545H443 ${angle?'A30 30 0 0 1 '+x+' '+y:''} L${end.join(' ')}`;
      q('.bend-glass').querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
      q('.bend-end').setAttribute('transform',`translate(${end.join(' ')})`);
      caption=state.bend===1?'转角已与纸样对齐。':'';
    }else if(i===3){
      const n=state.seal;
      q('.electrodes').style.opacity=Number(n>=1);
      const count=[44,44,3,19][n];
      q('.particles').innerHTML=Array.from({length:count},(_,k)=>`<circle cx="${530+k*223%495}" cy="${248+k*19%43}" r="2.5" fill="${n===3?'#bbc5d7':'#969397'}"/>`).join('');
      const btn=q('[data-action="gas"]');
      btn.textContent=['封装电极','抽气','充气','重新观察'][n];
      caption=['','电极已封接。','管内空气已抽出。','低压气体已充入，等待通电。'][n];
    }else if(i===4){
      el.classList.toggle('powered',state.tested);
      const btn=q('[data-action="power"]');
      btn.textContent=state.tested?'断开电源':'接通电源';
      btn.setAttribute('aria-pressed',state.tested);
      caption=state.tested?'这段灯管亮起来了。':'';
    }else{
      const installed=state.modules;
      const ghosts=this.parts.map(part=>`<g transform="${pose(target)}" class="socket">${part}</g>`).join('');
      q('.assembly').innerHTML='<rect x="738" y="230" width="540" height="433" rx="12" class="backplate"/>'+ghosts+this.parts.map((part,j)=>{
        const done=installed.includes(j);
        return `<g transform="${pose(done?target:positions[j])}" class="${done?'mounted':'piece grab'}" data-piece="${j}">${part}</g>`;
      }).join('');
      const btn=q('[data-action="install"]'),next=labels.findIndex((_,j)=>!installed.includes(j));
      btn.hidden=next<0;btn.textContent=next<0?'':'辅助安装'+labels[next];
      caption=installed.length===3?'招牌已组装，等待上街点亮。':`已安装 ${installed.length} / 3`;
    }
    q('.feedback').textContent=caption;
  }
  action(i,action){
    if(action==='next'){
      const target=i===5?'lighting':'craft-'+(i+2);
      document.getElementById(target).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      return;
    }
    if(action==='assist'){
      state[['trace','heat','bend'][i]]=1;
      if(i===1){this.torchX=370;this.torchY=192;}
    }
    if(action==='gas')state.seal=(state.seal+1)%4;
    if(action==='power'){state.tested=!state.tested;this.audio.cue('power');}
    if(action==='install')return this.install(labels.findIndex((_,j)=>!state.modules.includes(j)));
    this.render(i);save();
  }
  install(j){
    if(j<0||state.modules.includes(j))return;
    state.modules.push(j);this.render(5);save();this.audio.cue('glass');
    if(state.modules.length===3)this.action(5,'next');
  }
  point(e,svg){
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  start(e,i){
    const grip=e.target.closest('.grab');
    if(!grip||this.drag||e.button!==0)return;
    const svg=e.currentTarget;
    this.drag={id:e.pointerId,i,svg,grip,start:this.point(e,i===5?svg.querySelector('.assembly'):svg)};
    if(i===1)this.drag.tip=[this.torchX??790-420*state.heat,this.torchY??192];
    svg.setPointerCapture(e.pointerId);
    this.move(e);
  }
  move(e){
    const drag=this.drag;
    if(!drag||drag.id!==e.pointerId)return;
    const {svg,i,grip,start}=drag,p=this.point(e,i===5?svg.querySelector('.assembly'):svg);
    if(i===0){
      const path=svg.querySelector('.tracing'),pt=this.point(e,path),len=path.getTotalLength();
      let best=state.trace,distance=62;
      for(let n=Math.floor(best*400);n<=Math.min(400,Math.ceil(state.trace*400)+32);n++){
        const sample=path.getPointAtLength(len*n/400),gap=Math.hypot(pt.x-sample.x,pt.y-sample.y);
        if(gap<distance){best=n/400;distance=gap;}
      }
      state.trace=Math.max(state.trace,best>.99?1:best);
    }else if(i===1){
      this.torchX=clamp(drag.tip[0]+p.x-start.x,330,830);
      this.torchY=clamp(drag.tip[1]+p.y-start.y,112,330);
      if(Math.abs(this.torchY-192)<24 && this.torchX>=790-420*state.heat-65)state.heat=Math.max(state.heat,clamp((790-this.torchX)/420));
    }else if(i===2){
      const dx=p.x-443,dy=p.y-545;
      if(Math.hypot(dx,dy)>55)state.bend=clamp(Math.atan2(dy,dx)/(Math.PI/2));
      if(state.bend>.92)state.bend=1;
    }else if(i===5){
      const j=Number(grip.dataset.piece),[x,y,k]=positions[j];
      drag.offset=[x+p.x-start.x,y+p.y-start.y,k];
      grip.setAttribute('transform',pose(drag.offset));
      return;
    }
    this.render(i);
  }
  release(e,drop){
    const drag=this.drag;if(!drag||e.pointerId!==drag.id)return;
    this.drag=null;
    if(drag.i===5){
      const j=Number(drag.grip.dataset.piece),[x,y]=drag.offset??positions[j];
      const box=drag.grip.getBBox();
      const delta=positions[j][2]-target[2];
      if(drop && Math.hypot(x-target[0]+delta*(box.x+box.width/2),y-target[1]+delta*(box.y+box.height/2))<80)this.install(j);
      else this.render(5);
    }
    save();
  }
}
