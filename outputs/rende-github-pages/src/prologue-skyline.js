const faces = [
  ['#304459','#263348','#70949d','#d9bf94'],
  ['#473c54','#302e44','#a47789','#ffd09e'],
  ['#285161','#23374d','#8bc5bd','#ffe0a6'],
  ['#4f404c','#362e43','#c78e8d','#ffd5a6'],
  ['#3a4059','#292941','#898cb2','#f4ada1'],
];

function tower([x, y, width, height, side, kind, tone, depth], building) {
  const [face, shade, rim, lamp] = faces[tone];
  const base = y + height;
  const back = x + width;
  const rise = Math.sign(side) * -side * .27;
  const cols = Math.max(3, Math.floor(width / (kind === 'porthole' ? 18 : 12)));
  const rows = Math.floor(height / (depth * 3 + 12));
  const cell = (width - 12) / cols;
  const pitch = (height-16) / rows;
  const glass = [];
  const band = [];
  for (let row = 0; row < rows; row++) {
    let litRow = false;
    const litBand = [];
    for (let col = 0; col < cols; col++) {
      const score = (building * 13 + row * 17 + col * 31 + row * col * 7) % 29;
      const left = x + 7 + col * cell;
      const top = y + 10 + row * pitch;
      const windowWidth = cell * (kind === 'slab' ? .74 : .5);
      const lit = score < (depth > 1 ? 11 : 8);
      const ink = lit ? score % 5 < 2 ? '#a2d4d0' : lamp : shade;
      if (kind === 'porthole') {
        glass.push(`<circle cx="${(left+cell*.30).toFixed(1)}" cy="${(top+3).toFixed(1)}" r="${Math.min(4,cell*.28)}" fill="${ink}" opacity="${lit ? .79 : .61}"/>`);
      } else {
        glass.push(`<rect x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${windowWidth.toFixed(1)}" height="${Math.min(5.2,pitch*.4).toFixed(1)}" fill="${ink}" opacity="${lit ? .82 : .71}"/>`);
      }
      if (lit && score < 4) { litBand.push(`M${left.toFixed(1)} ${(top+2).toFixed(1)}h${windowWidth.toFixed(1)}`); litRow = true; }
    }
    if (litRow) band.push(litBand.join(' '));
  }
  const stepped = kind === 'spire'
    ? `<path d="M${x+width*.16} ${y}v-26h${width*.68}v26m-${width*.30} -25v-35" fill="${face}" stroke="${rim}" stroke-opacity=".48"/>`
    : `<path d="M${x+width*.18} ${y}v-12h${width*.61}v12" fill="${shade}"/>`;
  const guides = kind === 'slab' ? Array.from({length:Math.floor(rows/3)},(_,slot)=>`M${x} ${y+(slot+1)*pitch*3}h${width}`).join(' ') : '';
  return `<g opacity="${depth === 1 ? .69 : depth === 2 ? .9 : 1}">
    <path d="M${side>0?back:x} ${y}l${side} ${rise}v${height}l${-side} ${-rise}z" fill="${shade}" stroke="${rim}" stroke-opacity=".32"/>
    <path d="M${x} ${y}l${Math.max(0,-side)} ${rise}h${width}l${-Math.max(0,-side)} ${-rise}z" fill="${rim}" opacity=".52"/>
    ${stepped}
    <path d="M${x} ${y}h${width}v${height}h-${width}z" fill="${face}" stroke="${rim}" stroke-opacity=".32"/>
    <path d="M${x+1} ${y+1}h${width-2}v${height-2}h-${width-2}z" fill="url(#sky-face)" opacity="${depth*.13}"/>
    ${glass.join('')}
    <path d="${band.join(' ')}" stroke="${lamp}" stroke-width="4" opacity=".45" filter="url(#sky-window-glow)"/>
    ${guides ? `<path d="${guides}" stroke="${rim}" stroke-opacity=".29"/>` : ''}
    <path d="M${x+1} ${base-1}V${y+1}h${width-1}" fill="none" stroke="${rim}" stroke-opacity=".39"/>
  </g>`;
}

const distant = [
  [4,272,107,360,25,'slab',2,1],[86,227,84,380,29,'spire',4,1],[172,211,94,427,-20,'slab',4,1],
  [276,179,96,418,16,'slab',1,1],[358,256,60,350,17,'slab',3,1],[422,237,54,356,21,'slab',2,1],
  [532,213,102,410,17,'slab',2,1],[619,251,72,398,-22,'slab',0,1],[687,279,67,346,11,'slab',1,1],
  [743,209,99,380,21,'slab',2,1],[848,256,81,343,19,'slab',4,1],[922,177,93,403,27,'spire',1,1],
  [1012,248,90,377,-30,'slab',2,1],[1100,215,94,402,17,'slab',4,1],[1198,189,112,423,-19,'slab',0,1],
  [1305,245,110,391,23,'slab',3,1],
];
const central = [
  [-39,166,125,498,49,'slab',1,2],[47,331,62,377,28,'slab',4,2],[102,141,103,531,34,'slab',0,2],
  [192,269,112,429,-31,'slab',1,2],[265,314,74,386,-17,'slab',3,2],[319,99,108,538,36,'spire',0,2],
  [397,207,100,489,32,'porthole',3,2],[483,315,86,371,28,'slab',2,2],[549,275,79,378,-16,'slab',3,2],
  [610,362,81,317,-16,'slab',0,2],[688,335,82,319,27,'slab',2,2],[761,298,91,360,31,'slab',4,2],
  [833,350,75,348,-13,'slab',0,2],[877,124,109,519,46,'slab',2,2],[958,289,82,422,22,'slab',1,2],
  [1028,186,103,462,34,'porthole',3,2],[1124,300,124,431,-32,'slab',4,2],
  [1210,110,126,521,45,'spire',0,2],[1313,215,114,490,-24,'slab',2,2],
];
const near = [
  [-34,472,227,362,69,'slab',1,3],[159,533,99,258,22,'slab',3,3],[254,477,147,278,-43,'slab',2,3],
  [381,593,101,237,28,'slab',1,3],[479,514,102,256,29,'slab',3,3],[565,594,127,220,25,'slab',4,3],
  [760,543,128,267,-32,'slab',2,3],[857,569,121,249,31,'slab',1,3],[956,458,111,352,29,'slab',0,3],
  [1047,533,123,297,-23,'slab',3,3],[1153,445,125,383,41,'slab',1,3],[1285,511,164,361,42,'slab',4,3],
];

const layers = (items, start = 0) => items.map((item,index) => tower(item,index+start)).join('');

export function skylineArt() {
  return `
  <defs>
    <linearGradient id="sky-base" x2="0" y2="1"><stop stop-color="#162433"/><stop offset=".53" stop-color="#47576b"/><stop offset="1" stop-color="#b37b8b"/></linearGradient>
    <linearGradient id="sky-face" x2=".7" y2="1"><stop stop-color="#e59d9b" stop-opacity="0"/><stop offset=".53" stop-color="#a583a3"/><stop offset="1" stop-color="#ff9b73"/></linearGradient>
    <radialGradient id="sky-peach"><stop stop-color="#fecda3" stop-opacity=".88"/><stop offset=".48" stop-color="#f39791" stop-opacity=".37"/><stop offset="1" stop-color="#e97b9d" stop-opacity="0"/></radialGradient>
    <radialGradient id="sky-teal"><stop stop-color="#67d6c6" stop-opacity=".8"/><stop offset=".53" stop-color="#559dac" stop-opacity=".35"/><stop offset="1" stop-color="#809bd4" stop-opacity="0"/></radialGradient>
    <radialGradient id="sky-rose"><stop stop-color="#ef84b3" stop-opacity=".9"/><stop offset=".52" stop-color="#d4689d" stop-opacity=".39"/><stop offset="1" stop-color="#cd669e" stop-opacity="0"/></radialGradient>
    <linearGradient id="sky-road" x2=".69" y2="1"><stop stop-color="#53727c"/><stop offset=".52" stop-color="#a47c81"/><stop offset="1" stop-color="#343443"/></linearGradient>
    <linearGradient id="sky-roof" x2="1" y2="1"><stop stop-color="#5f5b72"/><stop offset=".42" stop-color="#333642"/><stop offset="1" stop-color="#252532"/></linearGradient>
    <filter id="sky-window-glow" x="-12%" y="-12%" width="124%" height="124%"><feGaussianBlur stdDeviation="2"/></filter>
  </defs>
  <path d="M0 0h1440v900H0z" fill="url(#sky-base)"/>
  <ellipse cx="716" cy="240" rx="648" ry="261" fill="url(#sky-peach)" opacity=".74"/>
  <ellipse cx="286" cy="257" rx="432" ry="306" fill="url(#sky-teal)" opacity=".55"/>
  <path d="M0 409V278l55-18 119 9 157-91 134 34 147-38 125 19 136-65 97 17 84 73 127 3 132 68 127-12v335H0Z" fill="#263c4c" opacity=".41"/>
  ${layers(distant)}
  <ellipse cx="781" cy="423" rx="699" ry="261" fill="url(#sky-peach)" opacity=".38"/>
  ${layers(central,20)}
  <ellipse cx="321" cy="491" rx="330" ry="201" fill="url(#sky-teal)" opacity=".47"/>
  <ellipse cx="1148" cy="529" rx="333" ry="212" fill="url(#sky-rose)" opacity=".44"/>
  <path d="M678 588 736 580 780 731 1031 900H516l194-175z" fill="url(#sky-road)"/>
  <path d="m690 614 47-6m-37 18 41-3m-32 39 47-3m-72 60 86-3m-116 48 151-1m-216 52 281 5" fill="none" stroke="#ffd5ab" stroke-opacity=".30" stroke-width="2"/>
  ${layers(near,50)}
  <path d="M-60 820 174 742l260 75 87 83H-60zm1500-22-183-57-266 78-71 81h520z" fill="url(#sky-roof)" stroke="#957787" stroke-opacity=".47"/>
  <path d="m0 834 174-67 204 54m764 2 119-54 179 63" fill="none" stroke="#b48e96" stroke-opacity=".58" stroke-width="2"/>
  <ellipse cx="234" cy="726" rx="304" ry="131" fill="url(#sky-teal)" opacity=".38"/>
  <ellipse cx="1228" cy="714" rx="313" ry="148" fill="url(#sky-rose)" opacity=".52"/>
  <path d="M0 899v-28l196-37 198 66zm1440 1v-32l-168-32-172 64z" fill="#292b3b"/>
  `;
}

export const streetBuildings = () => layers([
  [475,184,58,449,-17,'slab',1,1],[518,260,73,363,-19,'slab',2,1],
  [568,110,83,503,20,'slab',0,1],[634,195,64,421,14,'slab',3,2],
  [692,307,43,314,14,'slab',1,2],[731,236,56,391,-14,'slab',2,1],
  [772,135,72,489,17,'porthole',1,2],[826,246,83,401,19,'slab',3,1],
  [880,169,91,487,33,'slab',2,1],[950,107,100,516,32,'slab',0,1],
],90).replaceAll('url(#sky-face)','url(#lp-plum)').replaceAll('filter="url(#sky-window-glow)"','');
