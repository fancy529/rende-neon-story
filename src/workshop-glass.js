// Each band of the atlas is an unwrapped painted pipe, indexed by distance along
// the centreline and distance across the wall. Both coordinates follow the bend.
const materialRow = {cold: 0, hot: 1};
const sectionHeight = 193;
const centre = (sectionHeight - 1) / 2;
let atlasPromise;
function loadAtlas() {
  if (!atlasPromise) {
    const image = new Image();
    image.src = './assets/workshop/glass-surface.webp';
    atlasPromise = image.decode().then(() => {
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const bytes = ctx.getImageData(0, 0, image.width, image.height).data;
      return {pixels: new Uint32Array(bytes.buffer), width: image.width};
    });
  }
  return atlasPromise;
}

export function glass(d, cls = '', material = 'cold', phase = 0) {
  return `<g class="glass ${cls}" data-glass="${material}" data-phase="${phase}" aria-hidden="true">
    <path class="wall" d="${d}"/><path class="bore" d="${d}"/><path class="shine" d="${d}"/>
    ${cls === 'bend-glass' ? '<foreignObject class="paint" pointer-events="none"><canvas xmlns="http://www.w3.org/1999/xhtml"></canvas></foreignObject>' : '<image class="paint" preserveAspectRatio="none" pointer-events="none"/>'}</g>`;
}

// Fill one textured triangle. At tight inside corners the nearest wall wins
// over the wide, partially transparent fringe of a neighbouring segment.
function triangle(a, b, c, raster) {
  const {width, height, pixels, depth, ink, row, phase, atlasWidth} = raster;
  const bx = b.x-a.x, by = b.y-a.y, cx = c.x-a.x, cy = c.y-a.y;
  const det = bx*cy - by*cx;
  if (Math.abs(det) < .001) return;
  const left = Math.max(0, Math.floor(Math.min(a.x,b.x,c.x)));
  const right = Math.min(width-1, Math.ceil(Math.max(a.x,b.x,c.x)));
  const top = Math.max(0, Math.floor(Math.min(a.y,b.y,c.y)));
  const bottom = Math.min(height-1, Math.ceil(Math.max(a.y,b.y,c.y)));
  for (let y=top; y<=bottom; y++) {
    const dy = y+.5-a.y;
    for (let x=left; x<=right; x++) {
      const dx = x+.5-a.x, p = (dx*cy-dy*cx)/det, q = (dy*bx-dx*by)/det;
      if (p < -.0001 || q < -.0001 || p+q > 1.0001) continue;
      const t = Math.max(0,Math.min(192, Math.round(a.v + p*(b.v-a.v) + q*(c.v-a.v))));
      const index = y*width+x, distance = Math.abs(t-centre);
      if (distance > depth[index]) continue;
      const s = Math.round(phase+a.u+p*(b.u-a.u)+q*(c.u-a.u)) % atlasWidth;
      pixels[index] = ink[(row+t)*atlasWidth+s];
      depth[index] = distance;
    }
  }
}

function paintSurface(group, atlas, boardWidth, boardHeight) {
  const path = group.querySelector('.wall'), material = group.dataset.glass;
  const length = path.getTotalLength();
  if (!length) return;
  const target = group.querySelector('.paint');
  // Keep a round section on narrow displays even though the artboard is stretched.
  const ratio = Math.min(window.devicePixelRatio || 1, 1.45, 1800/boardWidth);
  const boxUnits=group.ownerSVGElement.viewBox.baseVal;
  // The final shot bakes the glass in drawing units. Camera moves affect wall and highlights together.
  const fixed=group.classList.contains('work-glass');
  const sx=fixed?5:boardWidth/boxUnits.width*ratio, sy=fixed?5:boardHeight/boxUnits.height*ratio;
  const wallRadius = fixed ? sx*5.6 : Math.min(30,Math.max(11,boardWidth/1366*24))*ratio;
  const band = material === 'cold' ? 25 : centre;
  const radius = wallRadius*band/24;
  const box = path.getBBox(), pad = radius+3;
  const ox = Math.floor(box.x*sx-pad), oy = Math.floor(box.y*sy-pad);
  const width = Math.ceil((box.x+box.width)*sx+pad-ox), height = Math.ceil((box.y+box.height)*sy+pad-oy);
  const canvas = target.querySelector('canvas') || document.createElement('canvas');
  canvas.width=width; canvas.height=height;
  const ctx=canvas.getContext('2d'), frame=ctx.createImageData(width,height);
  const raster={width,height,pixels:new Uint32Array(frame.data.buffer),depth:new Uint8Array(width*height).fill(255),
    ink:atlas.pixels,row:materialRow[material]*sectionHeight,phase:Number(group.dataset.phase),atlasWidth:atlas.width};
  const count=Math.max(1,Math.ceil(length/(fixed?1:7)));
  const points=Array.from({length:count+1},(_,i)=>{
    const d=length*i/count, p=path.getPointAtLength(d);
    return {x:p.x*sx-ox, y:p.y*sy-oy, u:d};
  });
  let prev;
  for (let i=0;i<=count;i++) {
    const here=points[i], before=points[Math.max(0,i-1)], after=points[Math.min(count,i+1)];
    const dx=after.x-before.x, dy=after.y-before.y, norm=Math.hypot(dx,dy)||1;
    const nx=dy/norm*radius, ny=-dx/norm*radius;
    const pair=[{x:here.x+nx,y:here.y+ny,u:here.u,v:centre-band},{x:here.x-nx,y:here.y-ny,u:here.u,v:centre+band}];
    if(prev){triangle(prev[0],prev[1],pair[0],raster);triangle(pair[0],prev[1],pair[1],raster);}
    prev=pair;
  }
  ctx.putImageData(frame,0,0);
  const place=()=>{
    for (const [key,value] of Object.entries({x:ox/sx,y:oy/sy,width:width/sx,height:height/sy}))target.setAttribute(key,value);
    group.classList.add('painted');
  };
  if (target.localName==='foreignObject') {place();return;}
  const generation=group.paintGeneration=(group.paintGeneration||0)+1;
  canvas.toBlob(blob=>{
    if(!blob || group.paintGeneration!==generation)return;
    const url=URL.createObjectURL(blob), old=target.getAttribute('href');
    target.onload=()=>{place(); if(old)URL.revokeObjectURL(old);};
    target.setAttribute('href',url);
  },'image/png');
}

export function attachGlass(board) {
  const groups=[...board.querySelectorAll('[data-glass]')];
  if (!groups.length) return;
  let atlas, visible=false, frame=0;
  const schedule=()=>{
    if(!visible || !atlas || frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const {width,height}=board.getBoundingClientRect();
      if (!width || !height) return;
      for(const g of groups){
        const key=[g.querySelector('.wall').getAttribute('d'),width,height].join('/');
        if(!g.querySelector('.wall').getAttribute('d') || g.paintKey===key)continue;
        g.paintKey=key;
        paintSurface(g,atlas,width,height);
      }
    });
  };
  new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible && !atlas)loadAtlas().then(a=>{atlas=a;schedule();}).catch(()=>{});
    else schedule();
  },{rootMargin:'50% 0px'}).observe(board);
  new ResizeObserver(schedule).observe(board);
  const moving=board.querySelector('.bend-glass .wall,.route .wall');
  if(moving)new MutationObserver(schedule).observe(moving,{attributes:true,attributeFilter:['d']});
}
