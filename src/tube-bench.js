import {clamp,mix,ramp,state,save} from './state.js';
import {glass,attachGlass} from './workshop-glass.js';
import {foreleg,signBody} from './sign.js';

const stations=[.15,.5,.85];
const ease=t=>t*t*(3-2*t);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clampArt=(i)=>`<g class="pipe-clip grab" data-clip="${i}" role="button" aria-label="扣合${['外侧','牛蹄处','内侧'][i]}管夹" aria-pressed="false">
  <ellipse class="contact" rx="5.6" ry="10" cy="1.8" fill="#100e18"/>
  <g stroke-width=".33" stroke="#201c24" fill="url(#clip-nickel)">
    <rect x="-3.9" y="-11.8" width="7.8" height="6" rx="1.5"/>
    <rect x="-3.9" y="5.8" width="7.8" height="6" rx="1.5"/>
    <path d="M-3 8H3V5.8H-3Z" fill="#b0977d"/>
    <g class="jaw">
      <path d="M-3 -9 Q-4 -4 -3 7 L-2 8H2L3 7Q4 -4 3 -9Z" fill="url(#clip-band)"/>
      <path d="M-2.6 -7Q-3.1 -3 -2.5 6" stroke="#ffe2b9" fill="none"/>
      <path d="M-2 6.8H2" stroke="#f5d49e"/>
    </g>
    <rect x="-4.4" y="-9.4" width="8.8" height="2.6" rx="1.1"/>
    <circle cy="9.7" r="1.15"/><path d="M-.8 10.1L.8 9.3" stroke-width=".5"/>
  </g>
  <rect class="clip-hit" fill="transparent"/>
</g>`;

function benchArt(){
  return `<svg class="craft-art" aria-label="前腿灯管近景" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="clip-nickel"><stop stop-color="#48414b"/><stop offset=".23" stop-color="#d1b99f"/><stop offset=".41" stop-color="#7d6c61"/><stop offset=".8" stop-color="#bda698"/><stop offset="1" stop-color="#554c5a"/></linearGradient>
      <linearGradient id="clip-band" x2="0%" y2="100%"><stop stop-color="#493c38"/><stop offset=".17" stop-color="#bd9770"/><stop offset=".35" stop-color="#fff0cc"/><stop offset=".47" stop-color="#bea47c"/><stop offset=".78" stop-color="#655246"/><stop offset=".96" stop-color="#d4b18a"/><stop offset="1" stop-color="#72594d"/></linearGradient>
      <linearGradient id="terminal" x2="0%" y2="100%"><stop stop-color="#91858b"/><stop offset=".14" stop-color="#dcd5ca"/><stop offset=".5" stop-color="#514a55"/><stop offset=".81" stop-color="#82747a"/><stop offset="1" stop-color="#363442"/></linearGradient>
      <filter id="glass-air" x="-140%" y="-80%" width="380%" height="260%"><feGaussianBlur stdDeviation="17"/></filter>
      <filter id="glass-wrap" x="-60%" y="-50%" width="220%" height="200%"><feGaussianBlur stdDeviation="3.3"/></filter>
      <path id="foreleg-glass" class="test-light"/>
    </defs>
    <g class="assembly">
      <g class="mount-plane">
        <g class="metal-body"></g>
        <use href="#foreleg-glass" transform="translate(2 4)" fill="none" stroke="#110e16" stroke-width="12" opacity=".7" filter="url(#glass-wrap)"/>
      </g>
      ${glass('','route work-glass')}
      <g class="lamp-fade">
        <g class="lit-paint" stroke="#FFF7E8" fill="none" stroke-linecap="round">
          <use href="#foreleg-glass" stroke-width="29" filter="url(#glass-air)" opacity=".21"/>
          <use href="#foreleg-glass" stroke-width="11" filter="url(#glass-wrap)" opacity=".76"/>
          <use href="#foreleg-glass" stroke-width="6.4"/>
        </g>
      </g>
      ${[0,1].map(()=>`<g class="tube-terminal">
        <path d="M-2 -5.5L7 -4V4L-2 5.5Z" fill="url(#terminal)" stroke="#443d43" stroke-width=".35"/>
        <ellipse cx="7" rx="1" ry="3.9" fill="#51474b" stroke="#aea197" stroke-width=".48"/>
        <rect x="-2" y="-5.85" width="3" height="11.7" rx="1" fill="url(#clip-nickel)"/>
        <path d="M-1.4 -4H.4" stroke="#ffe2bc" stroke-width=".55"/>
      </g>`).join('')}
      <g class="clasp-set">
        <path class="clip-rail grab" stroke-linecap="round" fill="none" stroke="transparent"/>
        ${stations.map((_,i)=>clampArt(i)).join('')}
      </g>
    </g>
  </svg>`;
}

// One sticky physical surface behind the two consecutive sheets of copy.
// All measurements, including the clip normals, live in the original cow drawing.
export class TubeBench {
  constructor(workshop){
    this.workshop=workshop;
    const [test,fix]=workshop.panels.slice(4);
    this.test=test;
    this.fix=fix;
    const stage=document.createElement('div');
    stage.className='tube-stage';
    test.before(stage);
    stage.innerHTML=`<div class="bench-pin board-4">${benchArt()}</div>`;
    stage.append(test,fix);
    this.pin=stage.firstElementChild;
    this.svg=this.pin.firstElementChild;
    this.art=this.svg.querySelector('.assembly');
    this.clips=[...this.art.querySelectorAll('.pipe-clip')];
    this.path=this.art.querySelector('.wall');
    this.rail=this.art.querySelector('.clip-rail');
    this.svg.addEventListener('pointerdown',e=>{
      if(!this.canFit || e.button!==0 || this.pointer!=null || !e.target.closest('.grab'))return;
      e.preventDefault();
      this.pointer=e.pointerId;
      this.svg.setPointerCapture(e.pointerId);
      this.sweep(e);
    });
    this.svg.addEventListener('pointermove',e=>this.sweep(e));
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      this.svg.addEventListener(type,e=>{
        if(this.pointer!==e.pointerId)return;
        if(type==='pointerup')this.sweep(e);
        this.pointer=this.last=null;
      });
    }
    this.clips.forEach((el,i)=>{
      el.addEventListener('keydown',e=>{
        if(e.key!==' '&&e.key!=='Enter')return;
        e.preventDefault();this.snap(i);
      });
      el.addEventListener('click',e=>{if(!e.detail)this.snap(i);});
    });
    attachGlass(this.pin);
    new ResizeObserver(()=>this.layout()).observe(this.pin);
  }
  design(amount){
    this.resetPull();
    const d=foreleg(amount);
    this.svg.querySelectorAll('.work-glass path,.test-light,.clip-rail').forEach(el=>el.setAttribute('d',d));
    this.art.querySelector('.metal-body').innerHTML=signBody(amount,'bench',true);
    this.layout();
  }
  locateHardware(){
    const n=this.path.getTotalLength();
    const sample=t=>this.path.getPointAtLength(clamp(t)*n);
    const locate=(el,t,reverse=false)=>{
      const p=sample(t),a=sample(t-.002),b=sample(t+.002);
      const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
      el.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle+(reverse?180:0)})`);
      return p;
    };
    this.positions=this.clips.map((el,i)=>locate(el,stations[i]));
    this.art.querySelectorAll('.tube-terminal').forEach((el,i)=>locate(el,i,!!i));
  }
  resetPull(){
    this.zoom?.cancel();
    this.zoom=null;
    this.busy=false;
    this.pin.classList.remove('turning');
    this.pull=state.clips.length===3?1:0;
    this.last=this.pointer=null;
    this.fix.classList.remove('revealing');
  }
  layout(){
    const w=this.pin.clientWidth,h=this.pin.clientHeight;
    if(!w||!h)return;
    this.locateHardware();
    this.w=w;this.h=h;
    this.svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const b=this.path.getBBox();
    const narrow=w<=h, short=h<=560&&!narrow;
    const k=Math.min(w*(short ? .48 : .77)/(b.height+22),h*(narrow ? .34 : short ? .58 : .43)/(b.width+29));
    this.near={k,x:w*(short ? .70 : .52),y:h*(narrow ? .65 : short ? .57 : .687),cx:b.x+b.width/2,cy:b.y+b.height/2};
    this.far={k:Math.min(w*(narrow ? .84:.52)/940,h*(narrow ? .46:.73)/795),x:w*(narrow ? .5:.677),y:h*(narrow ? .68:.54),cx:500,cy:(68+this.art.querySelector('#bench-cut').getBBox().height/2)};
    const hit=Math.max(20,48/k);
    this.rail.setAttribute('stroke-width',hit);
    for(const el of this.clips){
      const box=el.querySelector('.clip-hit');
      for(const [key,v] of Object.entries({x:-hit/2,y:-Math.max(22,hit/2),width:hit,height:Math.max(44,hit/2+12)}))box.setAttribute(key,v);
    }
    if(this.zoom)this.zoom.effect.setKeyframes(this.keyframes());
    this.update(true);
  }
  sync(){
    this.pin.classList.toggle('powered',state.tested);
    this.clips.forEach((el,i)=>el.setAttribute('aria-pressed',state.clips.includes(i)));
    this.update(true);
  }
  update(force=false){
    if(!this.near||!this.pin.clientHeight)return;
    const t=this.fix.hidden?0:clamp(-this.test.getBoundingClientRect().top/this.h);
    if(!force && this.lastScroll===t)return;
    this.lastScroll=t;
    this.pin.classList.toggle('board-5',t>.5);
    this.test.style.opacity=1-ease(ramp(t,0,.35));
    this.fix.style.opacity=ease(ramp(t,.68,.97));
    this.pin.style.setProperty('--current',1-ease(ramp(t,.03,.56)));
    this.pin.style.setProperty('--mount',ease(ramp(t,.24,.92)));
    this.pin.style.setProperty('--clasps',ease(ramp(t,.47,.92)));
    this.canFit=t>.79&&!this.fix.hidden&&state.tested&&state.craftIndex>=5&&!this.busy&&state.clips.length<3;
    this.pin.classList.toggle('fastening',this.canFit);
    this.clips.forEach(el=>el.setAttribute('tabindex',this.canFit?'0':'-1'));
    this.camera(this.pull*ease(ramp(t,.54,1)));
  }
  pose(p){
    const a=this.near,b=this.far;
    // First turn around the hoof, then travel up the leg, widening the field
    // without tweening a single control point on the workpiece.
    const turn=ease(ramp(p,0,.72)),wide=ease(ramp(p,.21,1));
    const focus=Math.sin(Math.PI*turn)*(1-wide);
    const k=a.k*Math.pow(b.k/a.k,wide);
    // Give the toe room below the pivot when the long axis becomes vertical.
    const lift=.19*this.h*Math.sin(Math.PI*ease(ramp(p,.04,.96)));
    const x=mix(a.x,b.x,ease(p)),y=mix(a.y,b.y,ease(p))-lift;
    const cx=mix(a.cx,b.cx,wide),cy=mix(a.cy,b.cy,wide)+focus*(this.positions[1].y-a.cy)*.63;
    return `translate(${x}px, ${y}px) rotate(${90*(1-turn)}deg) scale(${k}) translate(${-cx}px, ${-cy}px)`;
  }
  keyframes(){
    // Only rigid transforms. A compositor timeline keeps the pan independent
    // of script work and the SVG path never needs to be painted per pointer event.
    return Array.from({length:49},(_,i)=>({transform:this.pose(i/48)}));
  }
  camera(p){
    this.svg.style.transform=this.pose(p);
    this.pin.style.setProperty('--surround',.18+.82*ease(ramp(p,.16,.77)));
  }
  sweep(e){
    if(!this.canFit||e.pointerId!==this.pointer)return;
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(this.art.getScreenCTM().inverse());
    const prev=this.last||pt;
    this.last=pt;
    const dx=pt.x-prev.x,dy=pt.y-prev.y;
    this.positions.forEach(({x,y},i)=>{
      const f=clamp(((x-prev.x)*dx+(y-prev.y)*dy)/(dx*dx+dy*dy||1));
      if(Math.hypot(x-prev.x-f*dx,y-prev.y-f*dy)<Math.max(15,24/this.near.k)||e.target.closest('[data-clip]')===this.clips[i])this.snap(i);
    });
  }
  snap(i){
    if(!this.canFit||state.clips.includes(i))return;
    state.clips.push(i);
    this.workshop.audio.cue('clip');
    if(state.clips.length===3){
      this.busy=true;
      this.fix.classList.add('revealing');
      this.pin.classList.add('turning');
      if(this.lastScroll<.99)this.fix.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
      const zoom=this.svg.animate(this.keyframes(),{
        delay:300,duration:reduced.matches ? 1 : 1300,fill:'both',easing:'linear'
      });
      this.zoom=zoom;
      zoom.onfinish=()=>{
        if(this.zoom!==zoom)return;
        this.zoom=null;
        this.pull=1;
        this.busy=false;
        this.pin.classList.remove('turning');
        this.fix.classList.remove('revealing');
        this.workshop.render(5);
        zoom.cancel();
        this.workshop.unlockNext(5);
      };
    }
    this.workshop.render(5);
    save();
  }
}
