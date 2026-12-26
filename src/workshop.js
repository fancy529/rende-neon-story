import {fitWorkshop,upright} from './portrait-workshop.js';
import {gasTools,drawGas,gasMotion,sizeGasTools} from './gas-tools.js';
import {glass, attachGlass} from './workshop-glass.js';
import {clamp, state, save, craftCompletion} from './state.js';
import {cowOutline,frontLegStroke} from './prologue-art.js';
import {legShape, signParts} from './cow-study.js';

const boards = [
  ['绘制纸样','把线条变成灯管','取第一幕牛稿的前腿，放大成纸样。从笔尖起沿虚线向下，绕过牛蹄，再向上收笔。','M-4 131H1074Q1104 131 1104 161V769'],
  ['局部加热','让玻璃软下来','按住喷灯手柄，沿管壁向左扫到第二道刻痕。看火尖经过的地方如何由青灰变成橙红。','M1104 -1V162Q1104 192 1074 192H211Q181 192 181 222V769'],
  ['弯折灯管','一根玻璃管，一双手','向下拖动玻璃管末端，让软化的转角贴合虚线纸样。','M181 -1V515Q181 545 211 545H443Q473 545 473 575V769'],
  ['封装、抽气与充气','走进灯管内部','先封接两端电极，从排气口抽走空气，再充入低压气体。','M473 -1V240Q473 270 503 270H1134Q1164 270 1164 300V769'],
  ['灯管试亮','光从哪里来？','接通电源，观察填充气体放电时，这段玻璃管怎样亮起来。','M1164 -1V418Q1164 448 1134 448H251Q221 448 221 478V769'],
  ['招牌组装','让每一笔光各归其位','把牛形、中英文店名分别拖到虚线底板上。装好后，去街头点亮整块招牌。','M221 -1V150Q221 180 251 180H402'],
];
const results=[
  ['纸样描好了','牛蹄的转折已经标在纸上，可以按这段轮廓准备玻璃管。'],
  ['玻璃软化了','两道刻痕之间已受热，可以趁柔软时弯出转角。'],
  ['转角对齐了','弯好的玻璃管贴合了纸样，接下来要封上电极。'],
  ['低压气体已充入','电极已封接，空气已抽出。这段玻璃管可以试亮了。'],
  ['这段灯管亮了','电流通过管内气体，光沿着刚才弯出的转角亮起。'],
  ['招牌组装完成','牛形轮廓和中英文店名已装好，该去街头点亮它了。']
];
const labels=['牛形轮廓','英文店名','中文店名'];
const desktopParts=[[405,126,.31],[373,357,.45],[385,432,.61]];
const phoneParts=[[366,100,.34],[316,337,.53],[288,401,.78]];
const partPose=j=>(upright.matches?phoneParts:desktopParts)[j];
const target=[745,219,.54];
function pose([x,y,k]){return `translate(${x} ${y}) scale(${k})`;}
function stageArt(i) {
  switch(i){
    case 0:return `
      <g class="pattern"><path class="template"/><path class="tracing" pathLength="1"/><circle class="trace-stop" r="7"/>
      <g class="pen grab"><g transform="rotate(-125)"><image href="./assets/workshop/pencil.webp" x="-8.8" y="-0.6" width="18" height="122" pointer-events="visiblePainted"/></g></g>
      <g class="trace-cursor"><circle class="grip-ring" r="14"/><circle r="4" fill="#353a39"/></g>
      <path class="trace-hit grab"/><circle class="trace-grip grab" r="26" fill="transparent"/>
      <g class="measure"><path d="m0 0 17 18h44"/><text x="20" y="38">弯折位置</text></g></g>`;
    case 1:return `
      <defs>
        <linearGradient id="torch-flame" x1="0%" y1="0%" x2="35%" y2="100%"><stop stop-color="#fff4b6"/><stop offset=".3" stop-color="#fdc36e"/><stop offset=".63" stop-color="#ff88b3"/><stop offset="1" stop-color="#94b9ff"/></linearGradient>
        <filter id="flame-soft" x="-90%" y="-45%" width="300%" height="200%"><feGaussianBlur stdDeviation="4.5"/></filter><radialGradient id="flame-aura"><stop stop-color="#fff29a" stop-opacity=".85"/><stop offset=".28" stop-color="#ffc67b" stop-opacity=".52"/><stop offset=".55" stop-color="#fd81ad" stop-opacity=".28"/><stop offset=".79" stop-color="#a67be5" stop-opacity=".17"/><stop offset="1" stop-color="#8888ce" stop-opacity="0"/></radialGradient>
      </defs>
      <defs><linearGradient id="thermal-falloff"><stop stop-color="black"/><stop class="warm-leading" offset=".2" stop-color="white"/><stop class="warm-trailing" offset=".8" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="warm-glass-reveal" maskUnits="userSpaceOnUse" x="275" y="90" width="620" height="205"><rect class="thermal-span" x="790" y="90" width="0" height="205" fill="url(#thermal-falloff)"/></mask></defs>
      <g mask="url(#warm-glass-reveal)">${glass('M831 192H329','warm-paint','hot',215)}</g>
      <path class="tick" d="M370 155v10m0 54v11m420-75v10m0 54v11"/><path class="heat-direction" d="M628 248H547m12-10-12 10 12 10"/>
      <defs><radialGradient id="working-heat"><stop stop-color="#fffbd6"/><stop offset=".31" stop-color="#ffed72"/><stop offset=".7" stop-color="#ff884f" stop-opacity=".68"/><stop offset="1" stop-color="#fc765a" stop-opacity="0"/></radialGradient></defs>
      <g class="torch grab" transform="translate(790 192)">
        <rect x="-61" y="-26" width="190" height="302" fill="transparent" pointer-events="all"/>
        <g class="flame-light" pointer-events="none">
          <ellipse class="working-heat" rx="68" ry="23" fill="url(#working-heat)"/><ellipse class="tip-reflection" cx="-3" cy="0" rx="84" ry="26" fill="url(#flame-aura)"/>
          <ellipse transform="rotate(-16 8 31)" cx="8" cy="31" rx="29" ry="69" fill="url(#flame-aura)"/>
          <path opacity=".45" filter="url(#flame-soft)" d="M-5 -17C-9 12 -2 45 19 70C37 47 12 22 -5 -17Z" fill="url(#torch-flame)"/><path d="M-3 -5C4 17 -4 26 7 49Q12 60 20 73Q29 46 14 28Q7 21 -3 -5Z" fill="url(#torch-flame)"/>
          <path d="M8 34Q19 44 20 70Q9 54 8 34Z" fill="#e3f8ff"/>
        </g>
        <g transform="translate(20 69)"><g class="burner-body"><g transform="rotate(-15)">
          <image href="./assets/workshop/torch.webp" x="-17.1" y="-2" width="53.5" height="200"/>
        </g></g></g>
      </g>`;
    case 2:return '<path class="bend-target" d="M181 -1V515Q181 545 211 545H443Q473 545 473 575V769"/>'+glass('M473 699V769','bend-join','cold',985)+glass('','bend-glass')+'<circle class="bend-socket" cx="473" cy="699" r="13"/>'+'<g class="bend-end grab"><ellipse rx="82" ry="44" fill="transparent"/><circle class="grip-ring" r="16"/><circle r="7" fill="#ffe2a8"/></g>';
    case 3:return `<defs>
        <linearGradient id="section-glass" x2="0%" y2="100%">
          <stop stop-color="#8bbaba"/><stop offset=".045" stop-color="#383d54"/><stop offset=".095" stop-color="#90a8ba"/>
          <stop offset=".15" stop-color="#a0a7b9"/><stop offset=".28" stop-color="#465365"/><stop offset=".47" stop-color="#292c3a"/>
          <stop offset=".69" stop-color="#303246"/><stop offset=".83" stop-color="#62607a"/><stop offset=".94" stop-color="#424252"/>
          <stop offset=".98" stop-color="#b29aa9"/><stop offset="1" stop-color="#626579"/>
        </linearGradient>
        <linearGradient id="electrode-metal" x2="0%" y2="100%">
          <stop stop-color="#515269"/><stop offset=".18" stop-color="#b9c8c6"/><stop offset=".31" stop-color="#e6cdb7"/>
          <stop offset=".44" stop-color="#78708b"/><stop offset=".77" stop-color="#403d50"/><stop offset=".94" stop-color="#b48c88"/><stop offset="1" stop-color="#665e68"/>
        </linearGradient>
        <g id="electrode-cup" stroke-linejoin="round">
          <path d="M0 0h27" fill="none" stroke="#a6a9b0" stroke-width="4"/>
          <path d="M25 -4Q30 -7 35 -12L59 -14L59 14L35 12Q30 7 25 4Z" fill="url(#electrode-metal)" stroke="#838394" stroke-width="1"/>
          <ellipse cx="59" rx="4" ry="14" fill="#323444" stroke="#b8b3b8" stroke-width="1.3"/>
          <path d="M34 -8L54 -10" stroke="#f1dac4" stroke-width="1"/>
        </g>
      </defs>
      <g class="cutaway"><rect x="473" y="230" width="615" height="80" rx="40"/>
        <path class="section-reflection" d="M509 240Q780 235 995 241M691 298Q886 303 1047 295"/>
        <g class="particles">
          ${['air','gas'].map((type,j)=>Array.from({length:j?19:44},(_,k)=>{
            const x=550+k*223%459, y=249+k*19%43;
            return `<g class="${type}" data-lag="${(k*31%43)/43}">
              <g class="drift" style="animation-delay:-${k*.37}s;animation-duration:${2+k%5*.37}s"><circle cx="${x}" cy="${y}" r="${j?5:3.6}"/></g>
            </g>`;
          }).join('')).join('')}
        </g>
      </g>${gasTools()}`;
    case 4:return `<defs><mask id="discharge-reveal" maskUnits="userSpaceOnUse" x="-280" y="-280" width="1926" height="1328">
      <path class="test-light" pathLength="1" d="${boards[i][3]}"/></mask></defs>
      <g class="discharge" mask="url(#discharge-reveal)">${glass(boards[i][3],'lit-paint','lit')}</g>`;
    default:return '<g class="assembly"></g>';
  }
}
function controls(i){
  const controls=['','','<button data-dialog="bend">为什么需要吹气？</button>','',
    '<button data-action="power"></button>','<button data-dialog="assembly">工匠手札</button>'];
  return controls[i]+`<button class="watch-demo" data-dialog="demo-${i}"><span aria-hidden="true">▷</span> 操作演示</button>`;
}

export class WorkshopScene {
  constructor(section,audio){
    this.section=section;
    this.audio=audio;
    this.gasProgress=0;

    section.className='craft';
    section.innerHTML=boards.map(([label,title,body,path],i)=>`<article class="craft-board board-${i}" id="craft-${i+1}" aria-label="${label}">
      <canvas class="craft-atmos" aria-hidden="true"></canvas>
      <svg class="craft-art" viewBox="${i===0?'556 418 285 425':'0 0 1366 768'}" preserveAspectRatio="${i===0?'xMidYMid meet':'none'}" aria-label="${label}操作区">
        ${i<1||i===2?'':glass(path,'route')}${stageArt(i)}
      </svg>${i===0?`<svg class="paper-guide" viewBox="0 0 1366 768" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="paper-glass"><stop stop-color="#7b869b"/><stop offset=".24" stop-color="#bbcbd8"/><stop offset=".5" stop-color="#313543"/><stop offset=".82" stop-color="#74697e"/><stop offset="1" stop-color="#b5c1ce"/></linearGradient></defs>
        <path class="sample-link"/><path class="lead" pathLength="1"/><path class="inlet" fill="url(#paper-glass)" stroke="none"/></svg>`:''}<div class="craft-label">第二幕　／　一双手　 <b>0${i+1}</b>　${label}</div>
      <div class="craft-copy">${i===0?'<figure class="source-design"><svg viewBox="35 45 940 775" aria-label="第一幕牛形设计稿，深色实线标出前腿"><path class="source-outline"/><path class="source-leg"/></svg><figcaption>牛形设计稿 · 前腿取样</figcaption></figure>':''}<h2 tabindex="-1">${title}</h2><p class="instructions">${body}</p>
        ${i===3?'<div class="gas-key"><span>空气</span><span>填充气体</span></div>':''}
        ${i===1?'<small class="heat-reading"></small>':''}
        <p class="feedback" role="status"></p><div class="craft-tools">${controls(i)}${i!==4?'<button data-action="redo" hidden>重做本步</button>':''}<button data-action="next">${i===5?'前往街道':'下一道工序'} →</button></div></div></article>`).join('');
    this.panels=[...section.querySelectorAll('article')];
    this.panels.forEach((el,i)=>{
      el.addEventListener('click',e=>{
        const action=e.target.closest('button')?.dataset.action;
        if(action)this.action(i,action);
      });
      attachGlass(el);
      const svg=el.querySelector('svg');
      // On touchscreens a grip drag belongs to the tool; the rest of the sheet can scroll.
      svg.addEventListener('touchstart',e=>{
        if(e.cancelable && this.drag?.svg===svg)e.preventDefault();
      },{passive:false});
      svg.addEventListener('pointerdown',e=>this.start(e,i));
      svg.addEventListener('pointermove',e=>this.move(e));
      svg.addEventListener('pointerup',e=>this.release(e,true));
      svg.addEventListener('pointercancel',e=>this.release(e,false));
      svg.addEventListener('lostpointercapture',e=>this.release(e,false));
    });
    const tools=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting)continue;
        if(entry.target===this.panels[0])this.audio.stopPencil();
        else this.audio.stopTorch();
      }
    });
    tools.observe(this.panels[0]);
    tools.observe(this.panels[1]);
    const gas=this.panels[3];
    gas.addEventListener('keydown',e=>{
      if(!e.target.closest('.gas-grip')||this.drag||state.seal===3)return;
      const step={ArrowDown:1,ArrowRight:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
      if(!step)return;
      e.preventDefault();
      this.gasProgress=clamp(this.gasProgress+step*.1);
      this.audio.tool(['seal','pump','fill'][state.seal],this.gasProgress);
      this.render(3);
      if(this.gasProgress>.99)this.finishGas(true);
    });
    const sheets=new ResizeObserver(entries=>{
      for(const {target} of entries){
        const i=this.panels.indexOf(target);
        fitWorkshop(target,i,boards[i][3]);
        if(i===3)sizeGasTools(gas);
        if(i===2 || i===5)this.render(i);
      }
    });
    this.panels.slice(1).forEach(el=>sheets.observe(el));
    this.refreshDesign();
    const layout=new ResizeObserver(()=>this.alignPaperGuide());
    layout.observe(this.panels[0]);
    layout.observe(this.panels[0].querySelector('.craft-copy'));
    this.panels.forEach((_,i)=>this.render(i));
  }
  reset(){
    this.audio.stopPencil();
    this.audio.stopTorch();
    if(this.drag){
      const {svg,id}=this.drag;
      this.drag=null;
      if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);
    }
    this.torchX=this.torchY=undefined;
    this.gasProgress=0;
    this.panels[5].querySelector('.assembly').classList.remove('fitting');
    this.refreshDesign();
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
    if(!board.getClientRects().length)return;
    const guide=board.querySelector('.paper-guide'), mark=board.querySelector('.measure');
    // Carry the bend annotation to the next sheet's inlet in board coordinates.
    const end=new DOMPoint(61,18).matrixTransform(mark.getScreenCTM()).matrixTransform(guide.getScreenCTM().inverse());
    const local=guide.getScreenCTM().inverse();
    const onGuide=path=>path.getPointAtLength(path.getTotalLength()*.85).matrixTransform(path.getScreenCTM()).matrixTransform(local);
    const a=onGuide(board.querySelector('.source-leg')), b=onGuide(board.querySelector('.tracing'));
    const middle=(a.x+b.x)/2;
    guide.querySelector('.sample-link').setAttribute('d',`M${a.x} ${a.y} C${middle} ${a.y} ${middle} ${b.y} ${b.x} ${b.y}`);
    const inlet=upright.matches?1366*.90:1104;
    const join=Math.min(715,end.y+35);
    guide.querySelector('.lead').setAttribute('d',`M${end.x} ${end.y} H${inlet} V${join}`);
    const radius=Math.min(30,Math.max(11,board.clientWidth/1366*24))*1366/board.clientWidth;
    guide.querySelector('.inlet').setAttribute('d',`M${inlet-1} ${join} Q${inlet-1} 746 ${inlet-radius} 763 V770 H${inlet+radius} V763 Q${inlet+1} 746 ${inlet+1} ${join}Z`);
  }
  render(i){
    const el=this.panels[i];
    if(el.closest('[hidden]'))return;
    const q=sel=>el.querySelector(sel);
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
      el.style.setProperty('--heat',state.heat);
      const span=q('.thermal-span'), swept=420*state.heat, feather=34;
      span.setAttribute('x',790-swept-feather);
      span.setAttribute('width',swept+feather*2);
      span.setAttribute('opacity',Math.min(1,swept/15));
      q('.warm-leading').setAttribute('offset',feather/(swept+feather*2));
      q('.warm-trailing').setAttribute('offset',1-feather/(swept+feather*2));
      q('.heat-reading').hidden=state.heat===1;
      q('.heat-reading').textContent='已加热 '+Math.round(state.heat*100)+'%';
      caption=state.heat?'亮黄处正在受热，橙红处已扫过。':'冷玻璃 · 从右侧喷灯开始';
    }else if(i===2){
      const angle=state.bend*Math.PI/2;
      const x=443+30*Math.sin(angle),y=545+30*(1-Math.cos(angle));
      const end=[x+124*Math.cos(angle),y+124*Math.sin(angle)];
      const start=upright.matches?q('.craft-art').viewBox.baseVal.y-2:-1;
      const d=`M181 ${start}V515Q181 545 211 545H443 ${angle?'A30 30 0 0 1 '+x+' '+y:''} L${end.join(' ')}`;
      q('.bend-glass').querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
      q('.bend-join').style.visibility=state.bend===1?'visible':'hidden';
      q('.bend-end').setAttribute('transform',`translate(${end.join(' ')})`);
      caption=state.bend===1?'转角已贴合纸样，弯折完成。':state.bend?'已弯 '+Math.round(state.bend*90)+'° · 继续向目标圆环靠拢':'按住亮点向下转，松手前对准虚线末端。';
    }else if(i===3){
      caption=drawGas(el,state.seal,this.gasProgress);
    }else if(i===4){
      el.classList.toggle('powered',state.tested);
      const btn=q('[data-action="power"]');
      btn.textContent=state.tested?'断开电源':'接通电源';
      btn.setAttribute('aria-pressed',state.tested);
      caption=state.tested?'通电中 · 这段灯管已亮起。':'电源断开 · 观察管壁，按下开关试亮。';
    }else{
      const installed=state.modules;
      const ghosts=this.parts.map((part,j)=>`<g transform="${pose(target)}" class="socket ${installed.includes(j)?'fitted':''}">${part}</g>`).join('');
      q('.assembly').innerHTML='<rect x="738" y="230" width="540" height="433" rx="12" class="backplate"/>'+ghosts+this.parts.map((part,j)=>{
        const done=installed.includes(j);
        return `<g transform="${pose(done?target:partPose(j))}" class="${done?'mounted':'piece grab'}" data-piece="${j}">${part}</g>`;
      }).join('');
      for(const piece of el.querySelectorAll('.piece')){
        const box=piece.getBBox();
        const hit=document.createElementNS('http://www.w3.org/2000/svg','rect');
        const extra=upright.matches ? Math.max(10,(44*1020/el.clientWidth/partPose(Number(piece.dataset.piece))[2]-box.height)/2) : 10;
        for(const [key,v] of Object.entries({x:box.x-10,y:box.y-extra,width:box.width+20,height:box.height+extra*2,fill:'transparent',stroke:'none'}))hit.setAttribute(key,v);
        piece.prepend(hit);
      }
      for(const piece of el.querySelectorAll('.piece')){
        const j=Number(piece.dataset.piece);
        const box=piece.getBBox(), [x,y,k]=partPose(j);
        q('.assembly').insertAdjacentHTML('beforeend',`<text class="piece-caption" x="${x+k*(box.x+box.width/2)}" y="${y+k*box.y-8}">0${j+1}　${labels[j]}</text>`);
      }
      const next=labels.findIndex((_,j)=>!installed.includes(j));
      caption=installed.length===3?'三件已就位 · 去街头点亮整块招牌。':`已装 ${installed.length} / 3 · 可将${labels[next]}拖向对应的虚线。`;
    }
    const done=craftCompletion(state)[i];
    el.classList.toggle('step-done',done);
    const redo=q('[data-action="redo"]');
    if(redo)redo.hidden=![state.trace,state.heat,state.bend,state.seal||this.gasProgress,0,state.modules.length][i];
    q('.watch-demo').hidden=done;
    const next=q('[data-action="next"]');
    next.hidden=!done;
    next.textContent=i===5?'去街头点亮 →':'下一道工序 →';
    q('.instructions').textContent=done?results[i][1]:boards[i][2];
    if(done)caption=results[i][0];
    if(q('.feedback').textContent!==caption)q('.feedback').textContent=caption;
  }
  unlockNext(i){
    if(state.craftIndex!==i || !craftCompletion(state)[i])return;
    state.craftIndex=i+1;
    save();
    this.section.dispatchEvent(new Event('craft-access'));
  }
  advance(i){
    if(!craftCompletion(state)[i] || i>state.craftIndex)return;
    this.unlockNext(i);
    const target=i===5?'lighting':'craft-'+(i+2);
    this.section.dispatchEvent(new CustomEvent('craft-next',{detail:target}));
  }
  action(i,action){
    if(i>state.craftIndex || !state.enteredWorkshop)return;
    if(action==='next')return this.advance(i);
    const wasDone=craftCompletion(state)[i];
    if(action==='redo'){
      if(i===5)state.modules=[];
      else state[['trace','heat','bend','seal'][i]]=0;
      if(i===3)this.gasProgress=0;
      if(i===1)this.torchX=this.torchY=undefined;
    }
    if(action==='power'){state.tested=!state.tested;this.audio.cue('power');}
    const done=craftCompletion(state)[i];
    if(wasDone && !done){
      state.craftIndex=Math.min(state.craftIndex,i);
      this.section.dispatchEvent(new Event('craft-access'));
    }
    this.render(i);save();
    if(!wasDone && done)this.unlockNext(i);
  }
  finishGas(keyboard=false){
    this.audio.cue(['seal','vacuum','fill'][state.seal]);
    state.seal++;
    this.gasProgress=0;
    this.render(3);
    this.unlockNext(3);
    save();
    if(keyboard){
      const panel=this.panels[3];
      const focus=state.seal===3?'[data-action=next]':state.seal===2?'.valve .grab':'.pump .grab';
      panel.querySelector(focus).focus({preventScroll:true});
    }
  }
  install(j){
    if(j<0||state.modules.includes(j))return;
    state.modules.push(j);this.render(5);save();this.audio.cue('glass');
    if(state.modules.length===3)this.unlockNext(5);
  }
  point(e,svg){
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  start(e,i){
    const grip=e.target.closest('.grab');
    if(!grip||this.drag||e.button!==0||!state.enteredWorkshop||i>state.craftIndex)return;
    if([state.trace,state.heat,state.bend][i]===1)return;
    const svg=e.currentTarget;
    this.drag={id:e.pointerId,i,svg,grip,start:this.point(e,i===5?svg.querySelector('.assembly'):svg)};
    if(i===3){
      this.drag.scale=sizeGasTools(this.panels[3]);
      this.drag.amount=this.gasProgress;
    }
    if(i===0 && grip.classList.contains('pen')){
      const line=svg.querySelector('.tracing'), tip=line.getPointAtLength(line.getTotalLength()*state.trace);
      this.drag.pencilOffset={x:this.drag.start.x-tip.x,y:this.drag.start.y-tip.y};
    }
    if(i===5){
      svg.querySelector('.assembly').classList.add('fitting');
      svg.querySelectorAll('.socket')[Number(grip.dataset.piece)].classList.add('receiving');
    }
    if(i===1){
      this.drag.tip=[this.torchX??790-420*state.heat,this.torchY??192];
      this.audio.startTorch();
    }
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    this.move(e);
  }
  move(e){
    const drag=this.drag;
    if(!drag||drag.id!==e.pointerId)return;
    const {svg,i,grip,start}=drag,p=this.point(e,i===5?svg.querySelector('.assembly'):svg);
    const before=[state.trace,state.heat,state.bend,this.gasProgress][i];
    if(i===0){
      const path=svg.querySelector('.tracing'),pt=this.point(e,path),len=path.getTotalLength();
      if(drag.pencilOffset){pt.x-=drag.pencilOffset.x;pt.y-=drag.pencilOffset.y;}
      let best=state.trace,distance=upright.matches?30:19;
      for(let n=Math.floor(best*400);n<=Math.min(400,Math.ceil(state.trace*400)+85);n++){
        const sample=path.getPointAtLength(len*n/400),gap=Math.hypot(pt.x-sample.x,pt.y-sample.y);
        if(gap<distance){best=n/400;distance=gap;}
      }
      state.trace=Math.max(state.trace,best>.99?1:best);
    }else if(i===1){
      this.torchX=clamp(drag.tip[0]+p.x-start.x,330,830);
      this.torchY=192;
      this.audio.sweepTorch(this.torchX);
      state.heat=Math.max(state.heat,clamp((790-this.torchX)/420));
    }else if(i===2){
      const dx=p.x-443,dy=p.y-575;
      if(Math.hypot(dx,dy)>55)state.bend=clamp((Math.atan2(dy,dx)+Math.atan2(30,124))/(Math.PI/2));
      if(state.bend>.92)state.bend=1;
    }else if(i===3){
      this.gasProgress=gasMotion(drag,p);
    }else if(i===5){
      const j=Number(grip.dataset.piece),[x,y,k]=partPose(j);
      drag.offset=[x+p.x-start.x,y+p.y-start.y,k];
      grip.setAttribute('transform',pose(drag.offset));
      return;
    }
    const after=[state.trace,state.heat,state.bend,this.gasProgress][i];
    if(before!==after)this.audio.tool(['pencil','torch','bend',['seal','pump','fill'][state.seal]][i],after,after-before);
    this.render(i);
  }
  release(e,drop){
    const drag=this.drag;if(!drag||e.pointerId!==drag.id)return;
    this.drag=null;
    if(drag.i===0)this.audio.stopPencil();
    if(drag.i===1)this.audio.stopTorch();
    if(drag.i===5){
      drag.svg.querySelector('.assembly').classList.remove('fitting');
      const j=Number(drag.grip.dataset.piece),[x,y]=drag.offset??partPose(j);
      const box=drag.grip.getBBox();
      const delta=partPose(j)[2]-target[2];
      if(drop && Math.hypot(x-target[0]+delta*(box.x+box.width/2),y-target[1]+delta*(box.y+box.height/2))<(upright.matches?112:80))this.install(j);
      else this.render(5);
    }
    if(drag.i===3){
      if(drop && this.gasProgress>=.87)this.finishGas();
      else if(!drop){
        this.gasProgress=drag.amount;
        this.render(3);
      }
    }
    if(drag.i<3 && craftCompletion(state)[drag.i]){
      this.audio.cue(['paper','heated','glass'][drag.i]);
      this.unlockNext(drag.i);
    }
    save();
  }
}
