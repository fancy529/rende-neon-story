import {clamp, state, save} from './state.js';
import {cowOutline,frontLegStroke} from './prologue-art.js';
import {legShape, signParts} from './cow-study.js';

const boards = [
  ['绘制纸样','把线条变成灯管','取第一幕牛稿的前腿，放大成纸样。从笔尖起沿虚线向下，绕过牛蹄，再向上收笔。','M-4 131H1074Q1104 131 1104 161V769'],
  ['局部加热','让玻璃软下来','按住喷灯手柄，沿管壁向左扫到第二道刻痕。看火尖经过的地方如何由冷灰变成橙红。','M1104 -1V162Q1104 192 1074 192H211Q181 192 181 222V769'],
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
    case 0:return `
      <g class="pattern"><path class="template"/><path class="tracing" pathLength="1"/><circle class="trace-stop" r="7"/>
      <g class="pen"><path d="m0 0 4-15 31-37 8 7-31 38Z"/><path d="m0 0 3-9 5 4Z" fill="#37353a"/></g>
      <g class="trace-cursor"><circle class="grip-ring" r="14"/><circle r="4" fill="#353a39"/></g>
      <path class="trace-hit grab"/><circle class="trace-grip grab" r="26" fill="transparent"/>
      <g class="measure"><path d="m0 0 17 18h44"/><text x="20" y="38">弯折位置</text></g></g>`;
    case 1:return '<path class="heat-zone" pathLength="1" d="M790 192H370"/><circle class="heated" r="49" cy="192" cx="765" fill="url(#heat-wash)"/><path class="tick" d="M370 170v44m420-44v44"/><path class="heat-direction" d="M628 237H547m12-10-12 10 12 10"/><g class="torch grab" transform="translate(790 192)"><rect x="-61" y="-26" width="150" height="180" fill="transparent"/><path d="M0 0Q-8 41 20 70Q31 41 0 0" fill="#f89966"/><path d="M12 29Q11 56 21 69Q24 54 12 29" fill="#badfff"/><path d="m19 69 9-4 14 38-13 5Z" fill="#8b93a0"/><rect x="26" y="104" width="36" height="71" rx="8" fill="#555764" stroke="#c5b7a5"/><path d="M33 128h22m-22 9h22m-22 9h22" stroke="#e6d4b5" stroke-width="3"/></g>';
    case 2:return '<path class="bend-target" d="M181 -1V515Q181 545 211 545H443Q473 545 473 575V769"/>'+glass('M473 699V769','bend-join')+glass('','bend-glass')+'<circle class="bend-socket" cx="473" cy="699" r="13"/>'+'<g class="bend-end grab"><ellipse rx="82" ry="44" fill="transparent"/><circle class="grip-ring" r="16"/><circle r="7" fill="#ffe2a8"/></g>';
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
      <svg class="craft-art" viewBox="${i===0?'556 418 285 425':'0 0 1366 768'}" preserveAspectRatio="${i===0?'xMidYMid meet':'none'}" aria-label="${label}操作区">
        ${i===1?'<defs><radialGradient id="heat-wash"><stop stop-color="#ffb26f"/><stop offset=".42" stop-color="#ff6638" stop-opacity=".7"/><stop offset="1" stop-color="#ff6638" stop-opacity="0"/></radialGradient><clipPath id="glass-heat"><rect x="205" y="186" width="865" height="12" rx="6"/></clipPath></defs>':''}
        ${i<1||i===2?'':glass(path,'route')}${stageArt(i)}
      </svg>${i===0?'<svg class="paper-guide" viewBox="0 0 1366 768" preserveAspectRatio="none" aria-hidden="true"><path/></svg>':''}<div class="craft-label">第二幕　／　一双手　 <b>0${i+1}</b>　${label}</div>
      <div class="craft-copy">${i===0?'<figure class="source-design"><svg viewBox="35 45 940 775" aria-label="第一幕牛形设计稿，深色实线标出前腿"><path class="source-outline"/><path class="source-leg"/></svg><figcaption>牛形设计稿 · 前腿取样</figcaption></figure>':''}<h2>${title}</h2><p>${body}</p><p class="feedback" role="status"></p><div class="craft-tools">${controls(i)}${i<3||i===5?'<button data-action="redo" hidden>重做本步</button>':''}<button data-action="next">${i===5?'前往街道':'下一道工序'} →</button></div></div></article>`).join('');
    this.panels=[...section.querySelectorAll('article')];
    this.panels.forEach((el,i)=>{
      el.addEventListener('click',e=>{
        const action=e.target.closest('button')?.dataset.action;
        if(action)this.action(i,action);
      });
      const svg=el.querySelector('svg');
      // On touchscreens a grip drag belongs to the tool; the rest of the sheet can scroll.
      svg.addEventListener('touchstart',e=>{
        if(e.cancelable && this.drag?.svg===svg)e.preventDefault();
      },{passive:false});
      svg.addEventListener('pointerdown',e=>this.start(e,i));
      svg.addEventListener('pointermove',e=>this.move(e));
      svg.addEventListener('pointerup',e=>this.release(e,true));
      svg.addEventListener('lostpointercapture',e=>this.release(e,false));
    });
    this.refreshDesign();
    new ResizeObserver(()=>this.alignPaperGuide()).observe(this.panels[0]);
    this.panels.forEach((_,i)=>this.render(i));
  }
  refreshDesign(){
    const amount=state.design?(state.legs-30)/65:(1-.53)/.60;
    const shape=legShape(cowOutline,amount);
    const leg=legShape('M710 487 '+frontLegStroke,amount);
    const board=this.panels[0];
    board.querySelector('.source-outline').setAttribute('d',shape);
    board.querySelectorAll('.template,.tracing,.trace-hit,.source-leg').forEach(p=>p.setAttribute('d',leg));
    this.parts=signParts(amount);
    const street=document.querySelector('.install-sign');
    if(street)street.innerHTML='<svg viewBox="35 45 940 775" class="finished-sign">'+this.parts.map((part,j)=>`<g class="sign-part part-${j}">${part}</g>`).join('')+'</svg>';
    this.render(0);this.render(5);
    this.alignPaperGuide();
  }
  alignPaperGuide(){
    const board=this.panels[0];
    const guide=board.querySelector('.paper-guide'), mark=board.querySelector('.measure');
    // Carry the bend annotation to the next sheet's inlet in board coordinates.
    const end=new DOMPoint(61,18).matrixTransform(mark.getScreenCTM()).matrixTransform(guide.getScreenCTM().inverse());
    guide.firstElementChild.setAttribute('d',`M${end.x} ${end.y} H1104 V769`);
  }
  render(i){
    const el=this.panels[i], q=sel=>el.querySelector(sel);
    let caption='';
    if(i===0){
      const path=q('.tracing');
      path.style.strokeDasharray=state.trace+' 2';
      const p=path.getPointAtLength(path.getTotalLength()*state.trace);
      for(const sel of ['.pen','.trace-grip','.trace-cursor'])q(sel).setAttribute('transform',`translate(${p.x} ${p.y})`);
      const tip=path.getPointAtLength(path.getTotalLength());
      q('.trace-stop').setAttribute('cx',tip.x);q('.trace-stop').setAttribute('cy',tip.y);
      const hoof=path.getPointAtLength(path.getTotalLength()*.54);
      q('.measure').setAttribute('transform',`translate(${hoof.x} ${hoof.y})`);
      q('.measure').style.opacity=Number(state.trace===1);
      caption=state.trace===1?'纸样已描好，牛蹄的转折已标出。':state.trace?'已描 '+Math.round(state.trace*100)+'% · 可从笔尖接着画':'空心圆是终点，按住笔尖开始描线。';
    }else if(i===1){
      const x=this.torchX??790-420*state.heat;
      q('.torch').setAttribute('transform',`translate(${x} ${this.torchY??192})`);
      q('.heat-zone').style.strokeDasharray=state.heat+' 2';
      q('.heat-zone').style.opacity=Number(state.heat>0);
      q('.heated').setAttribute('cx',x);
      q('.heated').style.opacity=Number(state.heat>0 && Math.abs((this.torchY??192)-192)<24);
      caption=state.heat===1?'玻璃已软化，可以弯折。':state.heat?'受热区段 '+Math.round(state.heat*100)+'% · 继续向左移动':'冷玻璃 · 从右侧喷灯开始';
    }else if(i===2){
      const angle=state.bend*Math.PI/2;
      const x=443+30*Math.sin(angle),y=545+30*(1-Math.cos(angle));
      const end=[x+124*Math.cos(angle),y+124*Math.sin(angle)];
      const d=`M181 -1V515Q181 545 211 545H443 ${angle?'A30 30 0 0 1 '+x+' '+y:''} L${end.join(' ')}`;
      q('.bend-glass').querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
      q('.bend-join').style.visibility=state.bend===1?'visible':'hidden';
      q('.bend-end').setAttribute('transform',`translate(${end.join(' ')})`);
      caption=state.bend===1?'转角已贴合纸样，弯折完成。':state.bend?'已弯 '+Math.round(state.bend*90)+'° · 继续向目标圆环靠拢':'按住亮点向下转，松手前对准虚线末端。';
    }else if(i===3){
      const n=state.seal;
      q('.electrodes').style.opacity=Number(n>=1);
      const count=[44,44,3,19][n];
      q('.particles').innerHTML=Array.from({length:count},(_,k)=>`<circle cx="${530+k*223%495}" cy="${248+k*19%43}" r="${n===3?5:3.6}" fill="${n===3?'#90cfdd':'#c6bab0'}"/>`).join('');
      const btn=q('[data-action="gas"]');
      btn.textContent=['封装电极','抽气','充气','重新观察'][n];
      caption=['两端尚未封接 · 先装上电极。','① 两端电极已就位 · 接着抽走空气。','② 空气已抽出 · 可以充入低压气体。','③ 蓝色粒子表示填充气体，玻璃仍未通电。'][n];
    }else if(i===4){
      el.classList.toggle('powered',state.tested);
      const btn=q('[data-action="power"]');
      btn.textContent=state.tested?'断开电源':'接通电源';
      btn.setAttribute('aria-pressed',state.tested);
      caption=state.tested?'通电中 · 这段灯管已亮起。':'电源断开 · 观察管壁，按下开关试亮。';
    }else{
      const installed=state.modules;
      const ghosts=this.parts.map(part=>`<g transform="${pose(target)}" class="socket">${part}</g>`).join('');
      q('.assembly').innerHTML='<rect x="738" y="230" width="540" height="433" rx="12" class="backplate"/>'+ghosts+this.parts.map((part,j)=>{
        const done=installed.includes(j);
        return `<g transform="${pose(done?target:positions[j])}" class="${done?'mounted':'piece grab'}" data-piece="${j}">${part}</g>`;
      }).join('');
      for(const piece of el.querySelectorAll('.piece')){
        const box=piece.getBBox();
        const hit=document.createElementNS('http://www.w3.org/2000/svg','rect');
        for(const [key,v] of Object.entries({x:box.x-10,y:box.y-10,width:box.width+20,height:box.height+20,fill:'transparent',stroke:'none'}))hit.setAttribute(key,v);
        piece.prepend(hit);
      }
      const btn=q('[data-action="install"]'),next=labels.findIndex((_,j)=>!installed.includes(j));
      btn.hidden=next<0;btn.textContent=next<0?'':'辅助安装'+labels[next];
      caption=installed.length===3?'三件已就位 · 去街头点亮整块招牌。':`已装 ${installed.length} / 3 · 可将${labels[next]}拖向对应的虚线。`;
    }
    const done=[state.trace===1,state.heat===1,state.bend===1,state.seal===3,state.tested,state.modules.length===3][i];
    el.classList.toggle('step-done',done);
    const redo=q('[data-action="redo"]');
    if(redo)redo.hidden=![state.trace,state.heat,state.bend,0,0,state.modules.length][i];
    const assist=q('[data-action="assist"]');
    if(assist)assist.hidden=done;
    q('[data-action="next"]').textContent=done?(i===5?'前往街道 →':'下一道工序 →'):'跳过本步 →';
    if(q('.feedback').textContent!==caption)q('.feedback').textContent=caption;
  }
  action(i,action){
    if(action==='next'){
      const target=i===5?'lighting':'craft-'+(i+2);
      document.getElementById(target).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      return;
    }
    if(action==='redo'){
      if(i===5)state.modules=[];
      else state[['trace','heat','bend'][i]]=0;
      if(i===1)this.torchX=this.torchY=undefined;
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

  }
  point(e,svg){
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  start(e,i){
    const grip=e.target.closest('.grab');
    if(!grip||this.drag||e.button!==0)return;
    if([state.trace,state.heat,state.bend][i]===1)return;
    const svg=e.currentTarget;
    this.drag={id:e.pointerId,i,svg,grip,start:this.point(e,i===5?svg.querySelector('.assembly'):svg)};
    if(i===5)this.panels[i].querySelectorAll('.socket')[Number(grip.dataset.piece)].classList.add('receiving');
    if(i===1)this.drag.tip=[this.torchX??790-420*state.heat,this.torchY??192];
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    this.move(e);
  }
  move(e){
    const drag=this.drag;
    if(!drag||drag.id!==e.pointerId)return;
    const {svg,i,grip,start}=drag,p=this.point(e,i===5?svg.querySelector('.assembly'):svg);
    if(i===0){
      const path=svg.querySelector('.tracing'),pt=this.point(e,path),len=path.getTotalLength();
      let best=state.trace,distance=19;
      for(let n=Math.floor(best*400);n<=Math.min(400,Math.ceil(state.trace*400)+85);n++){
        const sample=path.getPointAtLength(len*n/400),gap=Math.hypot(pt.x-sample.x,pt.y-sample.y);
        if(gap<distance){best=n/400;distance=gap;}
      }
      state.trace=Math.max(state.trace,best>.99?1:best);
    }else if(i===1){
      this.torchX=clamp(drag.tip[0]+p.x-start.x,330,830);
      this.torchY=192;
      if(Math.abs(this.torchY-192)<24)state.heat=Math.max(state.heat,clamp((790-this.torchX)/420));
    }else if(i===2){
      const dx=p.x-443,dy=p.y-575;
      if(Math.hypot(dx,dy)>55)state.bend=clamp((Math.atan2(dy,dx)+Math.atan2(30,124))/(Math.PI/2));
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
