// Avenue coordinates come directly from the 1672 × 941 painting. The rail
// enters the back of the plate. Its near end lands on the right-hand pier.
function reflection(){
  let seed=384;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  return [[1034,'#fff7e8',35],[1086,'#97fbae',62],[1132,'#ff8964',40],[1195,'#fff7e8',24]].map(([x,color,width])=>{
    const segments=Array.from({length:55},()=>{
      const t=rnd(),spread=width*(.4+t);
      const left=x+(rnd()-.63)*spread+(x-1060)*t*.29;
      const y=746+195*t;
      return `<path d="M${left} ${y}l${(rnd()+.3)*spread*.51} -1" stroke-width="${rnd()*3+.6}" opacity="${.08+rnd()*.29}"/>`;
    });
    return `<g stroke="${color}">${segments.join('')}</g>`;
  }).join('');
}
export function streetMount(){
  return `<div class="avenue">
    <div class="avenue-paint"></div>
    <svg class="lamp-spill" viewBox="0 0 1672 941" aria-hidden="true">
      <defs>
        <radialGradient id="wall-light"><stop stop-color="#fff7e8" stop-opacity=".39"/><stop offset=".49" stop-color="#c9eac9" stop-opacity=".17"/><stop offset="1" stop-color="#fff7e8" stop-opacity="0"/></radialGradient>
        <linearGradient id="glazing" x1="0" x2="1" y1=".15" y2=".5"><stop stop-color="#fff7e8"/><stop offset=".47" stop-color="#94ffab"/><stop offset="1" stop-color="#ff8869"/></linearGradient>
        <filter id="wet-asphalt" x="-45%" y="-15%" width="190%" height="130%"><feGaussianBlur stdDeviation="4.1 1.15"/></filter>
        <clipPath id="wall-mask"><path d="M1310 299L1416 175V0H1672V795L1265 627V560L1299 541V417L1268 414L1326 382V299Z"/></clipPath>
      </defs>
      <g clip-path="url(#wall-mask)">
        <ellipse cx="1252" cy="311" rx="336" ry="321" fill="url(#wall-light)"/>
        <path fill="url(#glazing)" opacity=".36" d="M1364 305l35 -32v97l-35 26ZM1450 96l48 -56v81l-48 49ZM1305 438l10 -6v46l-10 6Z"/>
        <path fill="none" stroke="#ff9375" stroke-width="5" opacity=".32" d="M1273 591L1430 512L1568 480" style="filter:blur(4px)"/>
        <path d="M1351 638l76 -32v113l-76 16z" fill="url(#glazing)" opacity=".21" style="filter:blur(9px)"/>
      </g>
      <g filter="url(#wet-asphalt)">${reflection()}</g>
    </svg>
    <svg class="ironwork" viewBox="0 0 1672 941" aria-hidden="true">
      <defs>
        <linearGradient id="beam-edge"><stop stop-color="#aa94ab"/><stop offset=".52" stop-color="#847590"/><stop offset="1" stop-color="#463c60"/></linearGradient>
        <path id="braces" d="M1440 203V394M1440 233L1277 395L1186 248M1440 377L1302 237"/>
        <path id="rails" d="M1440 226L1090 254 M1440 380L1088 413"/>
      </defs>
      <g fill="none" stroke-linejoin="round">
        <use href="#braces" stroke="#161220" stroke-width="12" opacity=".65" transform="translate(8 8)" style="filter:blur(4px)"/>
        <use href="#braces" stroke="#292535" stroke-width="6"/>
        <use href="#braces" stroke="url(#beam-edge)" stroke-width="1.6" transform="translate(-2 -1)"/>
        <use href="#rails" stroke="#1a1827" stroke-width="12"/>
        <use href="#rails" stroke="#393447" stroke-width="7"/>
        <use href="#rails" stroke="url(#beam-edge)" stroke-width="2" transform="translate(0 -4)"/>
        <g class="metal-light">
          <use href="#rails" transform="translate(0 -4)" stroke="url(#glazing)" opacity=".58" stroke-width="2.3"/>
          <use href="#braces" transform="translate(-2 0)" stroke="url(#glazing)" opacity=".48" stroke-width="1.4"/>
        </g>
      </g>
      ${[225,380].map(y=>`<g transform="translate(1440 ${y}) skewY(-6)">
        <rect x="-7" y="-19" width="27" height="55" fill="#151322" opacity=".76" style="filter:blur(4px)"/>
        <rect x="-12" y="-24" width="22" height="48" rx="2" fill="#343043" stroke="#665673"/>
        <path d="M-12 24V-24H9" fill="none" stroke="#aea1a2" stroke-width="1.6"/>
        <path d="M-18 -6H6V7H-18" fill="#211c2e"/><circle cy="-15" r="3" fill="#9d8691"/><circle cy="15" r="3" fill="#a7968c"/>
      </g>`).join('')}
      <circle cx="1278" cy="394" r="5" fill="#817285"/>
    </svg>
    <div class="install-sign" role="img" aria-label="挂在皇后大道西的森美餐厅牛形招牌"></div>
  </div>`;
}
