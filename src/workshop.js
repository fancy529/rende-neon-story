import { bullInner } from './art.js';
import { clamp, save, state, moduleNames } from './state.js';

// Illustrator's four 1366 × 768 artboards, converted from bottom-left PDF coordinates.
const boards = [
  { points:[[0,130.835],[1104.095,130.835],[1104.095,768]], copy:[132.365,302.162], label:'绘制纸样', title:'把线条变成灯管', body:'工匠将设计放大成与成品尺寸一致的纸样，规划每一段玻璃管的弯曲与连接。', action:'沿着轮廓，描出灯管路线', assist:'辅助描线', done:'纸上的笔画，开始有了可以制作的路径。' },
  { points:[[1104.095,0],[1104.095,191.828],[181.285,191.828],[181.285,768]], copy:[683,394.561], label:'局部加热', title:'一根玻璃管，一双手', body:'玻璃经过加热逐渐软化。', action:'沿管壁移动光点，让热区经过转角', assist:'辅助加热', done:'玻璃已经软化，可以弯折了。' },
  { points:[[181.285,0],[181.285,545.01],[472.831,545.01],[472.831,768]], copy:[691.257,178.127], label:'沿纸样弯折', title:'一根玻璃管，一双手', body:'工匠沿着纸样反复弯折、调整，让坚硬的玻璃慢慢形成文字的笔画。', action:'将玻璃管上的光点拖到纸样转角', assist:'辅助弯折', done:'一个转折完成了。每一笔光的形状，都来自手工的控制。' },
  { points:[[472.831,0],[472.831,269.547],[1366,269.547]], copy:[132.365,394.561], label:'封装与发光', title:'光从哪里来？', body:'工匠封接电极，排除管内空气，再充入适当的低压气体。通电后，气体放电，原本透明的玻璃管开始发光。', action:'轻触管壁，接通电源', assist:'接通电源', done:'电流经过，灯管亮了。' },
  { copy:[132.365,394.561], label:'组装招牌', title:'让每一笔光各归其位', body:'牛形轮廓、中英文店名，一根根灯管被固定在招牌结构上。' },
];
const pathFrom = points => 'M' + points.map(point => point.join(' ')).join(' L');
const stages = ['trace','heat','bend','tested'];

export class WorkshopScene {
  constructor(section, audio, navigate) {
    this.section=section;
    this.audio=audio;
    this.navigate=navigate;
    this.index=-1;
    section.className='scene pinned tube-workshop';
    section.innerHTML=`<div class="pin tube-window"><svg class="tube-art" viewBox="0 0 1366 768" preserveAspectRatio="none" aria-label="灯管局部制作路径">
      <defs><linearGradient id="ws-spectrum" gradientUnits="userSpaceOnUse" x1="120" y1="570" x2="1180" y2="110"><stop stop-color="#acaaff"/><stop offset=".27" stop-color="#85e4e3"/><stop offset=".54" stop-color="#fff198"/><stop offset=".76" stop-color="#ffa1bb"/><stop offset="1" stop-color="#b9a7ff"/></linearGradient>
      <filter id="ws-halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="11"/></filter>
      <radialGradient id="ws-heat"><stop stop-color="#fff3a8" stop-opacity=".85"/><stop offset=".3" stop-color="#ffbd81" stop-opacity=".65"/><stop offset=".63" stop-color="#fa609c" stop-opacity=".3"/><stop offset="1" stop-color="#a985fa" stop-opacity="0"/></radialGradient></defs>
      <g class="tube-dust" aria-hidden="true"></g><path class="tube-guide"/><path class="tube-glass-base"/><path class="tube-rim"/><path class="tube-bloom" pathLength="1"/><path class="tube-live" pathLength="1"/><path class="tube-hit"/><circle class="tube-hot" r="63" fill="url(#ws-heat)"/><circle class="tube-dot" r="7"/>
      </svg><svg class="tube-assembly" viewBox="0 0 600 390" aria-label="招牌组装位置" hidden></svg><div class="tube-copy"><div class="form-place-label"></div><h2></h2><p class="tube-body"></p><div class="tube-instruction" aria-live="polite"></div>
      <div class="tube-actions"><button data-assist></button><button data-note data-dialog="bend">为什么弯管时还需要吹气？</button><button data-next>下一步 →</button></div></div></div>`;
    this.svg=section.querySelector('.tube-art');
    this.paths=[...this.svg.querySelectorAll('path')];
    this.dust=this.svg.querySelector('.tube-dust');
    let seed=1978;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    const flecks=[];
    for(let j=0;j<360;j++){
      const a=random()*Math.PI*2, r=Math.pow(random(),.72);
      const x=Math.cos(a)*110*r, y=Math.sin(a)*47*r+x*.17;
      flecks.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.4+random()*.9).toFixed(1)}" fill="${['#cfb2fc','#ffe496','#94eccb'][j%3]}" opacity="${((1-r)*.44+.06).toFixed(2)}"/>`);
    }
    this.dust.innerHTML=flecks.join('');
    this.assembly=section.querySelector('.tube-assembly');
    this.assembly.addEventListener('pointerdown',event=>{
      const part=event.target.closest('[data-part]');
      if(!part || this.drag || state.modules.includes(Number(part.dataset.part)))return;
      part.setPointerCapture(event.pointerId);
      this.drag={part,id:event.pointerId,start:this.assemblyPoint(event)};
    });
    this.assembly.addEventListener('pointermove',event=>{
      if(this.drag?.id!==event.pointerId)return;
      const p=this.assemblyPoint(event), {part,start}=this.drag;
      part.setAttribute('transform',`translate(${44+p.x-start.x} ${85+p.y-start.y})`);
    });
    this.assembly.addEventListener('lostpointercapture',event=>{
      if(this.drag?.id!==event.pointerId)return;
      this.drag=null;
      this.drawAssembly();
    });
    this.assembly.addEventListener('pointerup',event=>{
      if(this.drag?.id!==event.pointerId)return;
      const p=this.assemblyPoint(event),{part,start}=this.drag;
      this.drag=null;
      if(Math.hypot(p.x-start.x,p.y-start.y+70)<38)this.install(Number(part.dataset.part));
      else this.drawAssembly();
    });
    this.hit=section.querySelector('.tube-hit');
    this.dot=section.querySelector('.tube-dot');
    this.hot=section.querySelector('.tube-hot');
    this.hit.addEventListener('pointerdown',event=>this.start(event));
    this.hit.addEventListener('pointermove',event=>this.move(event));
    this.hit.addEventListener('lostpointercapture',()=>{this.pointer=null;save();});
    section.querySelector('[data-assist]').onclick=()=>this.index===4?this.install(moduleNames.findIndex((_,i)=>!state.modules.includes(i))):this.set(this.index===3 && state.tested?0:1);
    section.querySelector('[data-next]').onclick=()=>{
      if(this.index===4) return this.navigate('lighting');
      const travel=section.offsetHeight-section.firstElementChild.offsetHeight;
      this.navigate(section.offsetTop+(this.index+1.03)/boards.length*travel,true);
    };
    this.progress(0);
  }
  progress(amount) {
    const index=Math.min(boards.length-1,Math.floor(clamp(amount)*boards.length));
    if(this.index===index)return;
    if(this.pointer!=null && this.hit.hasPointerCapture(this.pointer))this.hit.releasePointerCapture(this.pointer);
    this.index=index;
    const board=boards[index], pin=this.section.firstElementChild;
    pin.style.setProperty('--copy-x',board.copy[0]/1366*100+'%');
    pin.style.setProperty('--copy-y',board.copy[1]/768*100+'%');
    pin.dataset.board=index;
    pin.querySelector('.form-place-label').textContent='第二幕　／　'+board.label;
    pin.querySelector('h2').textContent=board.title;
    pin.querySelector('.tube-body').textContent=board.body;
    const note=pin.querySelector('[data-note]');
    note.hidden=index!==2 && index!==4;
    note.dataset.dialog=index===4?'assembly':'bend';
    note.textContent=index===4?'一块招牌，需要多少双手？':'为什么弯管时还需要吹气？';
    this.assembly.toggleAttribute('hidden',index!==4);
    this.svg.style.display=index===4?'none':'';
    pin.querySelector('[data-assist]').hidden=false;
    pin.querySelector('[data-next]').textContent=index===4?'前往街道 →':'下一步 →';
    this.draw();
  }
  assemblyPoint(event) {
    return new DOMPoint(event.clientX,event.clientY).matrixTransform(this.assembly.getScreenCTM().inverse());
  }
  install(index) {
    if(index<0 || state.modules.includes(index))return;
    state.modules.push(index);
    this.audio.cue('glass');
    save();
    this.drawAssembly();
  }
  drawAssembly() {
    const parts=['cow','en','cn'], next=parts.findIndex((_,i)=>!state.modules.includes(i));
    this.assembly.innerHTML=parts.map((part,i)=>{
      const art=bullInner({legs:state.legs,part});
      return `<g transform="translate(44 15)" opacity="${state.modules.includes(i)?1:.16}">${art}</g>`+
        (i===next?`<g data-part="${i}" transform="translate(44 85)">${art}</g>`:'');
    }).join('');
    const assist=this.section.querySelector('[data-assist]');
    assist.hidden=next<0;
    assist.textContent=next<0?'':'辅助安装'+moduleNames[next];
    this.section.querySelector('.tube-instruction').textContent=next<0?'不同的笔画，逐渐组成完整的森美餐厅招牌。':'拖动'+moduleNames[next]+'，对齐上方的轮廓';
  }
  draw() {
    if(this.index===4){this.drawAssembly();return;}
    const i=this.index, board=boards[i], value=Number(state[stages[i]])||0;
    const points=board.points.map(p=>[...p]);
    if(i===2) points[2][1]-=(1-value)*175;
    const shape=pathFrom(points);
    for(const path of this.paths)path.setAttribute('d',path.classList.contains('tube-guide')?pathFrom(board.points):shape);
    const fraction=i===2?1:value;
    for(const path of this.section.querySelectorAll('.tube-live,.tube-bloom'))path.style.strokeDasharray=fraction+' 2';
    const length=this.hit.getTotalLength();
    const marker=this.hit.getPointAtLength(length*clamp(value,.035,.96));
    const [x,y]=i===2?points[2]:[marker.x,marker.y];
    for(const light of [this.dot,this.hot]){light.setAttribute('cx',x);light.setAttribute('cy',y);}
    this.dust.setAttribute('transform',`translate(${x} ${y})`);
    this.hot.style.opacity=i===1?'.88':i===3 && value?'.55':'.23';
    this.section.querySelector('.tube-instruction').textContent=value===1?board.done:board.action;
    this.section.querySelector('[data-assist]').textContent=i===3 && value?'断开电源':board.assist;
    this.dot.style.opacity=i===3 && value?'0':'1';
  }
  point(event) {
    return new DOMPoint(event.clientX,event.clientY).matrixTransform(this.svg.getScreenCTM().inverse());
  }
  start(event) {
    if(this.pointer!=null || event.button!==0)return;
    if(this.index===3){this.set(state.tested?0:1);return;}
    this.pointer=event.pointerId;
    this.hit.setPointerCapture(event.pointerId);
    this.move(event);
  }
  move(event) {
    if(this.pointer!==event.pointerId)return;
    const p=this.point(event);
    if(this.index===2){this.set(clamp((p.y-370.01)/175));return;}
    const value=state[stages[this.index]]||0,length=this.hit.getTotalLength();
    let best=value,dist=46;
    for(let n=Math.floor(value*160);n<=Math.min(160,Math.ceil(value*160)+15);n++){
      const q=this.hit.getPointAtLength(length*n/160),gap=Math.hypot(q.x-p.x,q.y-p.y);
      if(gap<dist){best=n/160;dist=gap;}
    }
    if(best>.975)best=1;
    if(best>value)this.set(best);
  }
  set(value) {
    const key=stages[this.index],old=Number(state[key]);
    state[key]=this.index===3?Boolean(value):value;
    if(old!==value && (value===1 || this.index===3))this.audio.cue(this.index===3?'power':'glass');
    this.draw();
    if(this.pointer==null || value===1)save();
  }
}
