import { signs } from './prologue-art.js';

const palette = {
  indigo:['#332f62','#211f42','#514b83','#7973aa'],
  cobalt:['#3d4e77','#292e56','#5a6b97','#879cb1'],
  sea:['#356779','#263f59','#4a8391','#96bad0'],
  plum:['#513b64','#332848','#765473','#b3819c'],
  brick:['#634252','#432d46','#82535a','#d28d83'],
  amber:['#77535a','#513840','#9c6d66','#e6a68a'],
};
const hue = {
  ember:['#ffd29e','#fe8b69','#e75179','#a33585'],
  lilac:['#ffe5d0','#e89cd8','#936acf','#6545a4'],
  aqua:['#d6fcce','#66e8d7','#41aac8','#4246a8'],
  amber:['#fff1b9','#ffc981','#f58973','#cd5775'],
};
const fixed = value => Number(value.toFixed(2));
const tones = ['#f2af78','#ffe4ae','#e48ba6','#9de0cf','#768ccb'];

function definitions(id) {
  return `<defs>
    <linearGradient id="${id}-sky" x1="0%" y1="10%" x2="90%" y2="90%"><stop stop-color="#242751"/><stop offset=".56" stop-color="#392950"/><stop offset="1" stop-color="#45334c"/></linearGradient>
    <linearGradient id="${id}-road" x1="35%" y1="0%" x2="62%" y2="100%"><stop stop-color="#866478"/><stop offset=".48" stop-color="#362e52"/><stop offset="1" stop-color="#292641"/></linearGradient>
    <linearGradient id="${id}-shade" x1="0%" y1="0%" x2="88%" y2="100%"><stop stop-color="#857eac" stop-opacity=".22"/><stop offset=".52" stop-color="#61486f" stop-opacity=".03"/><stop offset="1" stop-color="#201e41" stop-opacity=".51"/></linearGradient>
    ${Object.entries(hue).map(([key,[hot,skin,spill,edge]])=>`<radialGradient id="${id}-${key}" cx="49%" cy="48%" fx="39%" fy="37%" r="55%">
      <stop stop-color="${hot}" stop-opacity=".94"/><stop offset=".22" stop-color="${skin}" stop-opacity=".77"/><stop offset=".54" stop-color="${spill}" stop-opacity=".52"/><stop offset=".80" stop-color="${edge}" stop-opacity=".24"/><stop offset="1" stop-color="${edge}" stop-opacity="0"/>
    </radialGradient>`).join('')}
  </defs>`;
}

function glow(id,key,x,y,rx,ry,opacity,angle=0) {
  return `<ellipse class="lp-colour-wash" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}-${key})" opacity="${opacity}" ${angle ? `transform="rotate(${angle} ${x} ${y})"` : ''}/>`;
}

function block(id, input, seed) {
  const [x,y,w,h,flank,tone,roof='flat',lit=.9] = input;
  const [front,side,cap,edge] = palette[tone];
  const bottom = y+h;
  const lean = fixed(-Math.abs(flank)*.32);
  const right=x+w;
  const face = `M${x} ${y}H${right}V${bottom}H${x}Z`;
  const corner = flank>0 ? right:x;
  const flankShape = `M${corner} ${y}l${flank} ${lean}v${h}l${-flank} ${-lean}z`;
  const rows=Math.min(24,Math.max(3,Math.floor(h/16)));
  const cols=Math.min(12,Math.max(2,Math.floor(w/(roof==='porthole'?19:14))));
  const bay=(w-13)/cols;
  const level=(h-20)/rows;
  const windows=[];
  for (let row=0;row<rows;row++) {
    for (let col=0;col<cols;col++) {
      const hash=(seed*19+row*17+col*31+col*row*7) % 43;
      const band=(row+seed)%8===0;
      const active=hash < (band ? 22 : lit*15);
      const left=fixed(x+7+col*bay);
      const top=fixed(y+10+row*level);
      const fill=active ? tones[(row+col+seed)%tones.length] : side;
      const opacity=active ? (band ? '.79':'.64') : '.51';
      if (roof==='porthole') windows.push(`<circle cx="${fixed(left+bay*.27)}" cy="${fixed(top+3)}" r="${fixed(Math.min(4,bay*.26))}" fill="${fill}" opacity="${opacity}"/>`);
      else windows.push(`<path d="M${left} ${top}h${fixed(bay*(band?.80:.58))}v${fixed(Math.min(level*.35+1,4.9))}h${fixed(-bay*(band?.80:.58))}Z" fill="${fill}" opacity="${opacity}"/>`);
    }
  }
  const top = roof==='step' || roof==='crown' ? `<path d="M${x+w*.16} ${y}v-${roof==='crown'?27:14}h${w*.68}v${roof==='crown'?27:14}Z" fill="${front}" stroke="${edge}" stroke-opacity=".45"/>` : '';
  const antenna = roof==='crown' ? `<path d="M${x+w*.45} ${y-27}v-50m${w*.12} 50v-34" stroke="${edge}" stroke-opacity=".58"/>` : '';
  const streak = seed%5===2 ? glow(id,seed%2?'ember':'aqua',x+w*.62,y+h*.73,w*.66,h*.57,.43) : '';
  return `<g><path d="${flankShape}" fill="${side}"/><path d="M${x} ${y}l${flank} ${lean}h${w}l${-flank} ${-lean}Z" fill="${cap}"/>
    ${top}${antenna}<path d="${face}" fill="${front}"/><path d="${face}" fill="url(#${id}-shade)"/>
    <path d="M${x+1} ${bottom}V${y+1}h${w-1}" fill="none" stroke="${edge}" stroke-opacity=".39"/>
    ${windows.join('')}${streak}</g>`;
}

const far = [[-60,309,146,391,36,'indigo'],[74,286,108,320,28,'plum'],[174,251,89,416,36,'cobalt','step'],[241,299,149,350,32,'indigo'],[381,216,110,475,28,'cobalt','step'],[480,291,86,369,-20,'plum'],[541,283,96,398,31,'cobalt'],[610,236,80,402,18,'indigo','step'],[652,317,126,379,-29,'indigo'],[772,227,93,431,24,'cobalt','step'],[819,278,122,367,25,'plum'],[926,211,84,454,28,'cobalt'],[975,291,153,393,-42,'indigo'],[1121,235,122,464,37,'cobalt','step'],[1240,261,111,390,36,'plum'],[1324,287,128,323,29,'indigo']];
const skyline = [[-21,428,193,444,47,'plum','step'],[114,363,114,413,-35,'brick','porthole'],[214,252,128,483,41,'cobalt','step'],[325,444,110,370,-33,'brick'],[411,329,128,397,39,'sea','porthole'],[521,389,109,420,30,'plum'],[615,348,98,352,-29,'plum'],[686,440,99,282,32,'indigo'],[773,373,103,375,-33,'sea'],[842,388,110,398,31,'plum'],[939,284,133,458,35,'sea','crown'],[1055,379,105,382,-29,'plum'],[1145,226,123,492,31,'cobalt','step'],[1251,324,134,396,31,'brick'],[1366,249,136,467,-26,'plum','step']];
const foreground = [[-42,641,185,298,40,'brick'],[116,689,159,211,50,'plum'],[249,586,151,312,41,'sea'],[364,717,113,189,-36,'plum'],[458,636,128,265,31,'amber'],[555,719,97,184,-18,'indigo'],[779,665,117,235,43,'sea'],[874,729,111,177,31,'plum'],[951,628,112,271,-32,'brick'],[1043,609,144,304,39,'brick'],[1164,655,123,245,-33,'sea'],[1266,627,186,277,37,'plum']];
const cluster = [[424,227,87,413,25,'cobalt'],[487,186,87,434,22,'plum','step'],[554,281,82,349,-19,'plum'],[627,213,73,435,18,'indigo'],[674,336,62,307,-19,'cobalt'],[724,268,87,391,22,'sea'],[791,234,106,419,27,'plum','porthole'],[867,178,94,446,29,'cobalt','step'],[947,245,99,404,27,'plum']];

const towers = (id,records,offset=0) => records.map((record,index)=>block(id,record,index+offset)).join('');
const scene = (id,inner,label) => `<div class="lp-painted lp-painted-${id}"><svg class="lp-painted-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${definitions(id)}${inner}</svg></div>`;

const citySigns = [
  ['鐘錶',448,672,76,25,'jade',0],['旅館',536,625,82,33,'straw',3,{frame:'rails'}],
  ['藥房',797,659,72,30,'jadeOld',-2],['金行',981,687,104,37,'honey',-4,{frame:'rails'}],
  ['百貨',1208,610,110,39,'ruby',-4,{frame:'box',trim:'rose'}],
  ['酒|樓',303,592,75,150,'vermilion',-3,{frame:'rails',trim:'iris'}],
  ['金寶酒家',81,739,243,57,'vermilion',5,{form:'outline',frame:'corner',trim:'straw'}],
  ['戲|院',1101,620,71,147,'rose',1,{frame:'box',trim:'straw'}],
  ['茶室',821,740,119,39,'jade',-6,{frame:'rails'}],
];

export function paintedSkyline() {
  const id='wide';
  return scene(id,`
    <path d="M0 0h1440v900H0z" fill="url(#wide-sky)"/>
    ${glow(id,'lilac',365,248,660,406,.66,-10)}
    ${glow(id,'ember',1161,335,496,397,.45,9)}
    ${glow(id,'aqua',702,391,526,238,.51,-6)}
    <path d="M0 400 138 335l166 7 190-66 155 72 162-34 124 14 192-66 139 52 174 1v281H0Z" fill="#222441" opacity=".52"/>
    <g opacity=".63">${towers(id,far)}</g>
    ${glow(id,'lilac',1060,422,478,259,.43,7)}
    ${glow(id,'aqua',378,449,389,261,.40,-12)}
    ${towers(id,skyline,18)}
    <path d="M670 657 763 632 836 809 1040 900H466l197-142z" fill="url(#wide-road)"/>
    <path d="M698 664l49-10m-71 46 71-7m-101 52 108-7m-173 73 182-6m-247 42 280 8" fill="none" stroke="#cf9bb2" opacity=".41" stroke-width="2"/>
    ${towers(id,foreground,42)}
    <path d="m0 749 132-37 214 92 106 96H0zm1440-3-116-27-227 87-133 94h476z" fill="#312a51" stroke="#ae80a0" stroke-opacity=".28"/>
    ${glow(id,'aqua',96,748,307,155,.51,-13)}
    ${glow(id,'ember',230,759,228,123,.75,5)}
    ${glow(id,'aqua',860,731,201,129,.43,-7)}
    ${glow(id,'ember',1240,695,268,126,.77,-9)}
    ${glow(id,'lilac',1133,783,284,142,.53,3)}
    ${signs(citySigns,'paint-wide-sign')}
    <path d="M0 898 179 814l220 86zm1440 2-184-87-183 87z" fill="#24223f"/>
  `,'原创绘制的香港夜城远景。三层高楼叠在一起，粉橙与青紫光落在不同立面和楼脚。');
}

function facade(id,[x,top,width,height,pitch,fall,tone,light],seed) {
  const [front,side,cap,edge]=palette[tone];
  const right=x+width;
  const end=top+pitch;
  const bottom=top+height;
  const bottomRight=bottom+fall;
  const panel = `M${x} ${top}L${right} ${end}V${bottomRight}L${x} ${bottom}Z`;
  const clipping = `${id}-facade-${seed}`;
  const windows = [];
  const sill = [];
  for(let level=0;level<8;level++) {
    const floor=level/8;
    const balance=floor*fall+(1-floor)*pitch;
    sill.push(`M${x} ${fixed(top+height*floor)}l${width} ${fixed(balance)}`);
    for (let col=0;col<Math.max(3,Math.floor(width/28));col++) {
      const cols=Math.max(3,Math.floor(width/28));
      const left=x+(col+.18)*width/cols;
      const y=top+height*floor+balance*((left-x)/width)+11;
      const on=(col*29+level*13+seed*17+col*level)%17 < 6;
      const base=fixed(width/cols*.56);
      windows.push(`<path d="M${fixed(left)} ${fixed(y)}l${base} ${fixed(balance/cols*.56)}v${fixed(height*.055)}l${-base} ${fixed(-balance/cols*.56)}Z" fill="${on?tones[(col+seed+level)%tones.length]:side}" opacity="${on?.63:.59}"/>`);
    }
  }
  return `<defs><clipPath id="${clipping}"><path d="${panel}"/></clipPath></defs>
    <path d="${panel}" fill="${front}"/>
    <g clip-path="url(#${clipping})">
      <path d="${panel}" fill="url(#${id}-shade)"/>
      <path d="${sill.join(' ')}" fill="none" stroke="${side}" stroke-width="7" opacity=".62"/>
      ${windows.join('')}
      <path d="M${x} ${bottom-height*.19}L${right} ${bottomRight-height*.19}L${right} ${bottomRight-height*.13}L${x} ${bottom-height*.13}Z" fill="${cap}"/>
      <path d="M${x} ${bottom-height*.075}L${right} ${bottomRight-height*.075}V${bottomRight}L${x} ${bottom}Z" fill="${side}"/>
      ${glow(id,light,x+width*.58,top+height*.64,width*.84,height*.58,.79)}
    </g>
    <path d="M${x} ${top}L${right} ${end}V${bottomRight}" fill="none" stroke="${edge}" stroke-width="1.4" opacity=".41"/>`;
}

const facades = [
  [432,143,222,510,232,-76,'cobalt','aqua'],[769,353,205,236,-214,79,'plum','lilac'],
  [289,11,223,673,218,-60,'plum','ember'],[885,242,271,388,-204,103,'sea','aqua'],
  [122,-69,236,810,238,-77,'brick','ember'],[1031,168,246,521,-229,97,'plum','lilac'],
  [-38,-105,204,904,199,-64,'cobalt','lilac'],[1194,78,258,674,-127,97,'brick','amber'],
];
const streetSigns = [
  ['茶室',601,527,57,26,'rose',1],['藥房',744,533,73,26,'jadeOld',-3],['理|髮',820,412,44,106,'straw',2,{frame:'rails',trim:'rose'},97],
  ['粥麵',491,497,109,38,'jade',5,{frame:'rails'},-88],
  ['旅館',887,497,159,51,'vermilion',-9,{frame:'box',trim:'straw'},220],
  ['冰|室',439,359,63,153,'honey',-3,{frame:'box',trim:'jade'},-120],
  ['餐廳',1044,550,209,61,'straw',-10,{frame:'corner',trim:'rose',small:'粥麵'},232],
  ['華|興|金|行',1082,144,105,318,'rose',3,{frame:'box',trim:'jade',lean:-3},229],
  ['大酒樓',854,309,218,76,'straw',-6,{form:'outline',frame:'box',trim:'iris'},213],
  ['戲|院',153,128,107,242,'vermilion',4,{frame:'box',trim:'straw'},-152],
  ['金寶酒家',233,322,394,103,'vermilion',3,{form:'outline',frame:'corner',trim:'iris',small:'夜總會',smallTint:'jade'},-178],
  ['百貨',-62,488,229,82,'jade',4,{frame:'rails',trim:'rose'},-90],
  ['大|酒|家',1343,53,137,382,'straw',5,{form:'outline',frame:'box',trim:'rose'},168],
];

function cars() {
  return [[713,579,.27],[650,633,.45],[780,648,.49],[704,717,.72],[820,742,.78],[544,757,.94],[924,804,1.15]].map(([x,y,scale],index)=>`<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M0 41H96L122 67H-28Z" fill="#1e1d36" opacity=".44"/>
    <path d="M0 23 18 14l14-15h33l14 16 16 8v26H0Z" fill="${index%2?'#6d405b':'#96586d'}"/>
    <path d="M24 16 35 3h27l10 13Z" fill="#373751" stroke="#aa82a5" stroke-opacity=".59"/>
    <path d="M8 32h18m45 0h16" stroke="#ffd48f" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M35 40h24" stroke="#d4757e" stroke-width="3"/>
    ${index%3===0?'<path d="M39-3v-6h16v6Z" fill="#eebb88"/>':''}</g>`).join('');
}

export function paintedStreet() {
  const id='street';
  return scene(id,`
    <path d="M0 0h1440v900H0z" fill="url(#street-sky)"/>
    ${glow(id,'lilac',749,301,511,376,.73,7)}
    <g opacity=".68">${towers(id,cluster,74)}</g>
    <path d="M0 780 627 569h150l663 246v85H0z" fill="url(#street-road)"/>
    ${facades.map((facadePlan,index)=>facade(id,facadePlan,index)).join('')}
    <path d="M0 800 629 590m811 225L775 590" fill="none" stroke="#bb8fa8" stroke-opacity=".48" stroke-width="3"/>
    <path d="m533 900 158-303m196 303L738 600" fill="none" stroke="#e0a3a8" stroke-opacity=".25" stroke-width="2"/>
    <path d="M218 0q279 248 886 50M351 48q269 219 687 163" fill="none" stroke="#23213c" stroke-width="3" opacity=".69"/>
    ${glow(id,'aqua',129,427,257,288,.63,-14)}
    ${glow(id,'ember',373,374,297,185,.84,5)}
    ${glow(id,'lilac',1006,321,266,261,.56,8)}
    ${glow(id,'amber',1294,417,274,269,.72,6)}
    ${glow(id,'ember',627,746,268,105,.66,-20)}
    ${glow(id,'aqua',950,750,254,89,.44,15)}
    <path d="M235 798q145-52 248-53m-125 75q136-57 247-60m209-45q173 26 298 81m-203-48q121 29 251 83" fill="none" stroke="#ffa8a7" stroke-opacity=".26" stroke-width="5" stroke-linecap="round"/>
    ${cars()}
    ${signs(streetSigns,'paint-street-sign')}
  `,'原创绘制的香港街道。悬挑横牌和竖牌有支架和不同透视，光由灯管发出并染到墙面和路上。');
}
