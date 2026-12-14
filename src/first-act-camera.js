import {legShape as shape,pencilCow} from './cow-study.js';
import {state} from './state.js';
export function startFirstActCamera() {
  const act=document.getElementById('origin');
  const pin=act.querySelector('.wish-window'), field=act.querySelector('.form-field');
  const get=selector=>act.querySelector(selector);
  const line=get('#form-line'), detail=get('#form-detail'), handle=get('.form-handle');
  const outline=line.getAttribute('d'), features=detail.getAttribute('d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const captions=['但这头牛的模样，还需要一点修改。','站远一点，还认得吗？','于是，他建议把牛腿加长。','拖动牛腿，调整轮廓','现在，这头牛更容易被认出来了。'];
  const narration=['','制作师傅发现，牛腿太短，远远看去不够容易辨认。','','','形状确定了，接下来，要让它真正发光。'];
  const clamp=v=>Math.min(1,Math.max(0,v));
  function ease(a,b,v) {const k=clamp((v-a)/(b-a));return k*k*(3-2*k);}
  const next=get('.form-next');
  const standalone=!document.getElementById('workshop');
  const heading=get('h2'), tools=get('.form-tools'), end=get('.form-complete');
  const body=get('.form-narration'),observe=get('.form-observe'),place=get('.form-place');
  const old=get('.form-old'), comparison=get('.leg-comparison');
  let value=0, stage=-1, complete=state.design, pointer=null, dragStart=0, startValue=0, raf=0;
  function setLegs(n) {
    value=clamp(n);
    const foot=546+226*(.53+.60*value);
    get('.leg-rule').setAttribute('d',`M665 546h44m-12 0V${foot}m-32 0h44`);
    get('output').textContent=(1+.60*value/.53).toFixed(2)+' × 初始腿长';
    get('[data-finish]').disabled=value===0;
    line.setAttribute('d',shape(outline,value));
    detail.setAttribute('d',shape(features,value));
    handle.setAttribute('transform','translate(623 '+(546+226*(.53+.60*value))+')');
    handle.setAttribute('aria-valuenow',Math.round(value*100));
  }
  function draw() {
    raf=0;
    const h=pin.offsetHeight, pos=-act.getBoundingClientRect().top/h;
    const s=pos<.9?0:pos<1.75?1:pos<2.65?2:complete?4:3;
    const far=ease(.55,1.4,pos)*(1-ease(1.96,2.85,pos));
    const distance=reduced.matches?Number(s===1):far;
    act.style.setProperty('--far',distance);
    act.style.setProperty('--drift',distance*6+'%');
    act.style.setProperty('--scale',1-distance*.58);
    act.style.setProperty('--reveal',reduced.matches?0:1-ease(-.55,.55,pos));
    act.style.setProperty('--ink',.32+.55*ease(-.2,.55,pos));
    if(s===stage)return;
    stage=s; act.dataset.stage=s;
    heading.textContent=captions[s];
    comparison.hidden=s!==4;
    body.textContent=s===4?'通过夸张腿部比例，扩大腿部之间的负空间，使牛的轮廓在远距离观看时更加清晰。':narration[s];
    body.hidden=!body.textContent;
    observe.hidden=s!==0;
    place.textContent=s===0?'第一幕　／　一张草图':'第一幕　／　牛形修改';
    heading.classList.remove('arrive'); void heading.offsetWidth; heading.classList.add('arrive');
    tools.hidden=s!==3;end.hidden=s!==4;
    if(s!==4)end.querySelectorAll('details').forEach(note=>note.open=false);
    old.setAttribute('d',shape(outline,0));
    handle.setAttribute('tabindex',s===3?'0':'-1');
    if(s!==3 && pointer!==null && handle.hasPointerCapture(pointer)) handle.releasePointerCapture(pointer);
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw);}
  const pointY=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(field.getScreenCTM().inverse()).y;
  handle.addEventListener('pointerdown',e=>{
    if(stage!==3||pointer!==null||e.button!==0)return;
    pointer=e.pointerId;dragStart=pointY(e);startValue=value;handle.setPointerCapture(pointer);e.preventDefault();
  });
  handle.addEventListener('pointermove',e=>{if(e.pointerId===pointer)setLegs(startValue+(pointY(e)-dragStart)/(226*.60));});
  handle.addEventListener('lostpointercapture',()=>{pointer=null;});
  handle.addEventListener('keydown',e=>{
    const values={ArrowDown:value+.05,ArrowUp:value-.05,ArrowRight:value+.05,ArrowLeft:value-.05,Home:0,End:1};
    if(e.key in values){e.preventDefault();setLegs(values[e.key]);}
  });
  get('[data-reset]').onclick=()=>setLegs(0);
  function showComparison(){
    if(standalone)next.href='?workshop&legs='+(30+65*value)+'#workshop';
    captions[4]='调整前后，站远看一看';
    comparison.innerHTML=[0,value].map((v,i)=>`<figure><svg viewBox="0 0 1000 900" fill="none" stroke="currentColor" stroke-width="5">${pencilCow(v)}</svg><figcaption>${i?'调整后':'调整前'} · 数字复原</figcaption></figure>`).join('');
  }
  get('[data-finish]').onclick=()=>{
    if(value===0)return;
    complete=true;showComparison();draw();next.focus({preventScroll:true});
    act.dispatchEvent(new CustomEvent('design-finished',{bubbles:true,detail:{legs:30+65*value}}));
  };
  get('[data-revise]').onclick=()=>{
    complete=false;
    act.dispatchEvent(new Event('design-edit',{bubbles:true}));
    draw();handle.focus({preventScroll:true});
  };
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);reduced.addEventListener('change',schedule);
  const stops={'wish-store':0,'wish-observe':1.15,'wish-study':2.85,'wish-workshop':2.85,'wish-lit':2.85};
  for(const [id,pos] of Object.entries(stops)){
    const marker=document.createElement('span');marker.id=id;marker.style.cssText='position:absolute;top:'+pos*100+'svh';act.append(marker);
  }
  if(location.hash.slice(1) in stops)document.getElementById(location.hash.slice(1)).scrollIntoView();
  setLegs(complete?(state.legs-30)/65:0);
  if(complete)showComparison();
  draw();
  return () => {
    if(pointer!==null && handle.hasPointerCapture(pointer))handle.releasePointerCapture(pointer);
    pointer=null;
    complete=false;
    stage=-1;
    comparison.replaceChildren();
    setLegs(0);
    draw();
  };
}
