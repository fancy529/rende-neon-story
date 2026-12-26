import {clamp} from './state.js';

const actions=[
  '按住任一金色接头，向管内推入两端电极。',
  '电极已就位。向下拉动活塞，抽走空气。',
  '空气已抽出。把蓝色阀柄顺时针转到右侧，充入气体。',
];
const names=['推入电极','向下拉活塞','顺时针旋转阀柄'];
const slider=i=>'class="grab gas-grip" role="slider" tabindex="0" aria-label="'+names[i]+'" aria-valuemin="0" aria-valuemax="100"';
export function gasTools(){
  return `<defs>
    <linearGradient id="pump-metal">
      <stop stop-color="#363442"/><stop offset=".15" stop-color="#938a9e"/><stop offset=".29" stop-color="#ead2b3"/>
      <stop offset=".36" stop-color="#9d96a6"/><stop offset=".8" stop-color="#43445f"/><stop offset="1" stop-color="#9799a6"/>
    </linearGradient>
    <linearGradient id="pump-grip" x2="0" y2="1"><stop stop-color="#fff5ca"/><stop offset=".34" stop-color="#ecb978"/><stop offset="1" stop-color="#825a5f"/></linearGradient>
  </defs>
  <g class="electrodes">
    ${[1,-1].map(side=>`<g data-side="${side}">
      <use href="#electrode-cup"/>
      <g ${slider(0)}>
        <rect x="-88" y="-38" width="160" height="76" fill="transparent" stroke="none" pointer-events="all"/>
        <rect x="-48" y="-23" width="58" height="46" rx="7" fill="url(#pump-grip)" stroke="#dec19d" stroke-width="1"/>
        <path d="M-37 -15v30m10-30v30m10-30v30" stroke="#6e4955" stroke-width="3"/>
        <path class="tool-direction" d="M72 0h44l-13-13m13 13-13 13"/>
      </g>
    </g>`).join('')}
  </g>
  <g class="gas-station">
    <path d="M-11 -7H11V44H-11Z" fill="url(#pump-metal)" stroke="#9295ac"/>
    <path d="M-17 4H17M-17 15H17" stroke="#897d85" stroke-width="6"/>
    <g class="pump">
      <path d="M-28 32H28V88H-28Z" fill="url(#pump-metal)" stroke="#9b9bb2"/>
      <path d="M7 43h21M13 53h15M7 63h21M13 73h15" stroke="#e8d6c0" stroke-width="2"/>
      <path class="piston" stroke="#b8afae" stroke-width="13"/>
      <path class="tool-direction" d="M0 144V198l-12-12m12 12 12-12"/>
      <g ${slider(1)}>
        <rect x="-66" y="-36" width="132" height="72" fill="transparent" pointer-events="all"/>
        <rect x="-51" y="-12" width="102" height="24" rx="12" fill="url(#pump-grip)"/>
        <path d="M-29 -8H29" stroke="#ffefcc" stroke-width="2"/>
      </g>
    </g>
    <g class="valve" transform="translate(0 94)">
      <circle r="55" fill="url(#pump-metal)" stroke="#b4b8cf"/>
      <circle r="49" fill="#252637" stroke="#3d414f" stroke-width="5"/>
      <path class="tool-direction" d="M0 -70A70 70 0 0 1 70 0l-13-12m13 12 8-15"/>
      <g ${slider(2)}>
        <circle r="66" fill="transparent" pointer-events="all"/>
        <path d="M-9 -40Q0 -56 9 -40L16 0A16 16 0 0 1 -16 0Z" fill="#80ddec" stroke="#c1f4ff" stroke-width="2"/>
        <circle r="9" fill="url(#pump-metal)"/>
        <path d="M0 -39V-24" stroke="#2b5066" stroke-width="3"/>
      </g>
    </g>
  </g>`;
}

// Turn displacement into progress in the tool's own coordinates, including
// the finger's offset from the knob. Never finish a step on a tap.
export function gasMotion(drag,p){
  const {start,grip,amount,scale}=drag;
  const dx=p.x-start.x,dy=p.y-start.y;
  const side=grip.closest('[data-side]');
  if(side)return clamp(amount+dx*Number(side.dataset.side)/148);
  if(grip.closest('.pump'))return clamp(amount+dy/(100*scale.y));
  const angle=amount*Math.PI/2;
  const x=44*Math.sin(angle)+dx/scale.x;
  const y=44*Math.cos(angle)-dy/scale.y;
  return clamp(Math.atan2(x,Math.max(.001,y))/(Math.PI/2));
}

export function drawGas(board,n,t){
  const q=sel=>board.querySelector(sel);
  board.dataset.seal=n;
  for(const tip of board.querySelectorAll('[data-side]')){
    const side=Number(tip.dataset.side);
    const x=(side===1?473:1088)-(n?0:148*(1-t)*side);
    tip.setAttribute('transform',`translate(${x} 270) scale(${side} 1)`);
    tip.querySelector('.gas-grip').style.display=n?'none':'';
  }
  const station=q('.gas-station');
  station.style.display=n===1||n===2?'':'none';
  q('.pump').style.display=n===1?'':'none';
  q('.valve').style.display=n===2?'':'none';
  q('.piston').setAttribute('d','M0 88V'+(107+100*t));
  q('.pump .grab').setAttribute('transform','translate(0 '+(107+100*t)+')');
  q('.valve .grab').setAttribute('transform','rotate('+90*t+')');
  for(const handle of board.querySelectorAll('.gas-grip'))handle.setAttribute('aria-valuenow',Math.round(t*100));
  // Particles converge at the exhaust port, then spread from the same point.
  for(const particle of board.querySelectorAll('.particles > g')){
    const gas=particle.classList.contains('gas');
    const flow=gas?(n===3?1:n===2?t:0):(n===0?1:n===1?1-t:0);
    const fraction=clamp(flow*1.7-Number(particle.dataset.lag)*.7);
    const {cx,cy}=particle.querySelector('circle');
    const out=1-fraction;
    particle.style.transform='translate('+(820-cx.baseVal.value)*out+'px,'+(310-cy.baseVal.value)*out+'px)';
    particle.style.opacity=Math.min(1,fraction*2);
  }
  return actions[n] || '';
}

export function sizeGasTools(board){
  const w=board.clientWidth,h=board.clientHeight;
  if(!w||!h)return;
  const unit=Math.min(clamp(w/1366,.66,1.4),h/720);
  const box=board.querySelector('.craft-art').viewBox.baseVal;
  const scale={x:box.width*unit/w,y:box.height*unit/h};
  // Counter the non-uniform SVG scale so particles stay round on tall phones.
  for(const dot of board.querySelectorAll('.particles circle')){
    const x=dot.cx.baseVal.value,y=dot.cy.baseVal.value;
    dot.setAttribute('transform',`translate(${x} ${y}) scale(${scale.x} ${scale.y}) translate(${-x} ${-y})`);
  }
  const station=board.querySelector('.gas-station');
  station.setAttribute('transform',`translate(820 310) scale(${scale.x} ${scale.y})`);
  return scale;
}
