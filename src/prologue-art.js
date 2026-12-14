export const frontLegStroke = 'C697 512 689 556 693 587 C695 621 711 650 720 683 C726 700 736 710 741 720 L753 737 Q751 744 729 749 L700 752 Q692 751 690 743 L685 720 C668 706 666 683 659 662 C652 634 642 605 642 574';
export const cowOutline = 'M170 163 C232 157 328 160 405 155 C495 151 580 143 674 116 L688 112 C683 99 684 91 691 89 C710 84 735 88 752 98 C769 86 785 82 797 73 C804 66 811 68 815 76 C819 83 823 84 827 78 C833 69 842 67 848 75 L857 88 C871 83 883 81 901 72 C907 68 909 72 908 79 C906 94 897 104 889 112 C894 126 894 142 892 159 C893 178 910 192 929 205 C938 211 940 222 935 232 C929 254 911 267 886 274 C856 280 835 273 816 258 C805 251 800 242 793 233 C776 246 764 263 758 285 C747 326 744 369 734 412 C729 449 723 477 710 487 ' + frontLegStroke + ' C642 618 640 648 646 674 C649 701 646 725 643 734 C650 744 656 755 655 765 L608 774 Q598 772 599 763 L604 748 C593 738 590 726 588 710 C585 677 573 658 571 631 C570 603 558 587 551 561 C545 538 543 522 535 513 C477 507 427 519 381 522 L370 522 Q369 538 354 539 L343 533 Q323 535 319 527 C286 529 276 518 269 514 C258 547 245 572 229 604 C222 624 209 639 210 653 C216 682 238 708 247 737 C249 746 243 750 246 755 L259 774 Q263 787 246 789 L213 789 Q204 787 207 775 L212 758 C199 746 198 725 187 708 C173 686 156 666 162 650 C169 628 174 603 173 580 C166 588 160 604 153 617 C148 639 150 654 148 669 C150 693 151 718 153 738 C157 747 168 760 172 770 Q177 780 165 783 L118 786 Q110 785 112 776 L116 755 C103 750 99 744 103 727 L110 689 C112 669 112 651 104 635 C92 612 86 589 88 574 C71 573 60 559 56 547 C50 526 58 510 67 493 C78 471 83 451 80 428 C74 383 70 342 67 301 C61 247 74 211 98 190 C118 175 142 167 170 163Z';
export const cowDetails = 'M688 112 C692 130 705 139 727 139 M888 112 Q879 116 873 114 M757 161 C752 142 754 125 775 111 M800 143 Q814 121 845 139 Q830 163 800 143Z M855 215 C867 215 866 234 883 237 C895 246 900 245 911 234 C918 227 928 233 934 222 M854 217 C848 227 850 247 867 254 Q886 264 911 253 M88 574 C104 568 113 562 113 546 Q119 524 111 500 M175 537 Q168 516 169 481 C168 446 173 413 180 391 M603 464 Q629 482 638 515 C646 540 645 553 642 574 M599 750 Q615 737 642 735 M684 721 Q697 711 726 706 M113 755 Q133 747 153 738 M211 758 Q223 751 244 752';

import { streetLettering, streetTubes } from './street-sign-lettering.js';
import { handDrawnLine, letterPath, tubeLight } from './neon-lettering.js';
import { skylineArt, streetBuildings } from './prologue-skyline.js';

const accents = {
  crown: 'M18 -6Q46 -47 73 -11Q51 -15 44 -24Q36 -11 18 -6Z M43 -40l4-8 4 8-4 8Z',
  marquee: 'M-12 8q-13 19-2 37m-5-17-17 2m8-9 1 18 M172 -4q18 3 25 16m-14 39q15-6 19-19',
  bow: 'M-6 45l-21 10 23 7 M153 4q22 5 28 21m-3-5 13 5-12 6 M2 63q25 8 56 2',
  base: 'M8 61q62 -12 130 -2m-102 12q38-8 81-5',
};

function signLettering(copy, width, height, mode) {
  const rows = copy.split('|');
  const advance = rows.length > 1 ? .99 : mode === 'outline' ? 1.025 : .96;
  const size = Math.min(height / (rows.length * 1.1), width / (Math.max(...rows.map(row => [...row].length)) * advance));
  const curves = rows.map((row, rowIndex) => [...row].map((glyph, col) => {
    const signX = (width - [...row].length * size * advance) / 2 + col * size * advance;
    const signY = (height - rows.length * size * 1.07) / 2 + rowIndex * size * 1.07 + [0,1.8,-.7,2.1][col % 4];
    const twist = [0,-1.8,2.2,-.8][(rowIndex + col) % 4];
    return `<path transform="translate(${signX.toFixed(2)} ${signY.toFixed(2)}) scale(${(size / 100).toFixed(4)}) rotate(${twist} 50 50)" d="${letterPath(glyph,mode)}"/>`;
  }).join('')).join('');
  return { curves, size, vertical: rows.length > 1 };
}

function signFrame(kind, width, height) {
  const margin = Math.min(height*.14,12);
  const left = -margin;
  const right = width + margin;
  const bottom = height + margin;
  if (kind === 'box') return `M${left} ${bottom}V${-margin}H${right}V${bottom}Z`;
  if (kind === 'rails') return `M${left} ${-margin}H${right} M${left} ${bottom}H${right}`;
  if (kind === 'corner') return `M${left+15} ${-margin}H${right}V${bottom-14}Q${right} ${bottom} ${right-14} ${bottom}H${left}`;
  return '';
}

function signBracket(width, height, arm) {
  if (!arm) return `<path d="M${width*.13} -12v16m${width*.73} -16v16" fill="none" stroke="#b5a0a0" stroke-width="2" opacity=".35"/>`;
  const edge = arm < 0 ? 0 : width;
  const span = edge - arm;
  const upper = height * .16;
  const lower = height * .81;
  const at = fraction => arm + span * fraction;
  const rails = `M${arm} ${upper}H${at(1.08)} M${arm} ${lower}H${at(1.08)}`;
  const braces = `M${at(.23)} ${upper}L${at(.67)} ${lower} M${at(.52)} ${lower}L${at(.92)} ${upper}`;
  const gauge = Math.max(1.35, Math.min(3.1, height*.045));
  return `<g fill="none" stroke-linejoin="round">
    <path d="${braces}" stroke="#403d51" stroke-width="${gauge*.76}"/>
    <path d="${rails}" stroke="#454154" stroke-width="${gauge}"/>
    <path d="${rails} ${braces}" transform="translate(0 ${-gauge*.35})" stroke="#b49eaa" stroke-opacity=".56" stroke-width="${gauge*.21}"/>
  </g>`;
}

export function signs(items, prefix) {
  return items.map(([copy, left, top, width, height, tint, angle, profile, arm = 0], index) => {
    const { form, frame, trim, small, smallTint, emblem, lean = 0 } = typeof profile === 'string' ? {emblem:profile} : profile ?? {};
    const { curves, size, vertical } = signLettering(copy,width,height,form);
    const id = prefix + index;
    const direction = vertical ? 1 : -1;
    const weight = form === 'outline' ? 2.9 : [7.1,6.1,7.9,6.4][index % 4];
    const ornament = accents[emblem] ? `<path d="${accents[emblem]}" transform="scale(${width / (emblem === 'crown' ? 94 : 180)} ${emblem === 'crown' ? width / 94 : height / 62})"/>` : '';
    const smallHeight = small ? Math.min(30,height*.32) : 0;
    const outline = signFrame(frame,width,height + (small ? smallHeight + 5 : 0));
    const smallText = small ? signLettering(small,width*.88,smallHeight).curves : '';
    return `<g class="lp-sign-${id}" data-lettering="${copy.replaceAll('|','')}" data-form="${form ?? 'single'}"><g transform="translate(${left} ${top}) rotate(${angle}) skewY(${direction*2+lean})">
      ${signBracket(width,height,arm)}
      ${outline ? tubeLight(id+'-rim',`<path d="${outline}"/>`,trim ?? tint,Math.max(1.2,Math.min(size*.022,2.4)),9) : ''}
      ${tubeLight(id,curves,tint,weight,Math.max(4,Math.min(size*.17,16)),true)}
      ${smallText ? `<g transform="translate(${width*.06} ${height+5})">${tubeLight(id+'-small',smallText,smallTint ?? 'jadeOld',6,5,true)}</g>` : ''}
      ${ornament ? tubeLight(id+'-ornament',ornament,tint,2.7,8) : ''}
    </g></g>`;
  }).join('');
}

const svgLayer = (name, body) => `<svg class="lp-layer ${name}" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
const windows = (left, top, width, cols, rows, depth) => {
  return Array.from({length: rows}, (_, row) => Array.from({length: cols}, (_, col) => {
    const unit = width / cols;
    const x = left + col * unit;
    const y = top + row * 73 + col * depth;
    const light = (col * 3 + row * 7) % 11 < 3;
    return `<path d="M${x} ${y}l${unit*.62} ${depth*.62}v39l${-unit*.62} ${-depth*.62}z" fill="${light ? '#e8aa86' : '#201e2b'}" opacity="${light ? '.53' : '.62'}"/><path d="M${x+unit*.31} ${y+depth*.31}v39" stroke="#372c40" opacity=".65"/>`;
  }).join('')).join('');
};
const row = (left, top, width, direction, count) => Array.from({ length:count },(_, index) => {
  const size = width * (.94 ** index);
  const x = left + direction * index * (width*.68);
  const y = top + direction * index * 2 - index*7;
  return `<g transform="translate(${x} ${y})"><path d="M0 0l${size} -9v64l${-size} 9Z" fill="${index%2 ? 'url(#lp-cool-window)' : 'url(#lp-warm-window)'}"/><path d="M${size*.36} -2v65m${size*.3} -69v65" stroke="#2d2434" stroke-width="2"/><path d="M-5 -7l${size+9} -9 5 10L-7 5Z" fill="#423146"/></g>`;
}).join('');

function traffic() {
  const lanes = [
    [665,592,.26,'#794030'],[739,611,.32,'#685548'],[703,643,.43,'#8c3930'],
    [780,655,.46,'#7c6c54'],[670,682,.58,'#8b4c36'],[819,710,.66,'#704d42'],
    [718,740,.79,'#903a32'],[896,782,1.04,'#7c6351'],[565,791,1.16,'#91372d'],
  ];
  return lanes.map(([x,y,scale,color], index) => `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-12 37-32 54h118L66 36" fill="#271818" opacity=".48"/>
    <path d="M0 16 14 12 24-3h42l13 17 12 6v21H0z" fill="${color}" stroke="#472923" stroke-width="2"/>
    <path d="M24 12 31 1h31l9 12" fill="#29292a" stroke="#b58960" stroke-opacity=".57"/>
    <path d="M9 27h16m46 0h13" stroke="#ff4c22" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M36 32h19" stroke="#f6c074" stroke-width="3.6"/>
    ${index%3===2 ? '<path d="M37-4v-5h16v5" fill="#fbbd71"/>' : ''}
  </g>`).join('');
}

const distance = `
  <defs>
    <linearGradient id="lp-sky" x2=".38" y2="1"><stop stop-color="#1f2438"/><stop offset=".62" stop-color="#574958"/><stop offset="1" stop-color="#ce8f87"/></linearGradient>
    <linearGradient id="lp-left" x2=".95" y2=".85"><stop stop-color="#352b3b"/><stop offset=".46" stop-color="#504053"/><stop offset=".72" stop-color="#825466"/><stop offset="1" stop-color="#4a374a"/></linearGradient>
    <linearGradient id="lp-right" x2=".25" y2="1"><stop stop-color="#28293a"/><stop offset=".47" stop-color="#43354b"/><stop offset=".83" stop-color="#644857"/><stop offset="1" stop-color="#b16d72"/></linearGradient>
    <linearGradient id="lp-road" x2=".78" y2="1"><stop stop-color="#695365"/><stop offset=".48" stop-color="#332c41"/><stop offset="1" stop-color="#352934"/></linearGradient>
    <linearGradient id="lp-warm-window" x2=".47" y2="1"><stop stop-color="#bd7081"/><stop offset=".48" stop-color="#f5bf9c"/><stop offset="1" stop-color="#805468"/></linearGradient>
    <linearGradient id="lp-cool-window" x2=".7" y2="1"><stop stop-color="#527692"/><stop offset=".57" stop-color="#95c2bb"/><stop offset="1" stop-color="#6e5f7f"/></linearGradient>
    <radialGradient id="lp-peach"><stop stop-color="#f7ad91" stop-opacity=".88"/><stop offset=".46" stop-color="#e78b8a" stop-opacity=".47"/><stop offset="1" stop-color="#dd7799" stop-opacity="0"/></radialGradient>
    <radialGradient id="lp-mint"><stop stop-color="#8ce0c9" stop-opacity=".75"/><stop offset=".48" stop-color="#5fadaa" stop-opacity=".45"/><stop offset="1" stop-color="#7188bc" stop-opacity="0"/></radialGradient>
    <radialGradient id="lp-plum"><stop stop-color="#7363ad" stop-opacity=".69"/><stop offset="1" stop-color="#9a5b9e" stop-opacity="0"/></radialGradient>
    <radialGradient id="lp-verm"><stop stop-color="#ed5b2b" stop-opacity=".78"/><stop offset=".38" stop-color="#c33a1e" stop-opacity=".41"/><stop offset="1" stop-color="#9d3d22" stop-opacity="0"/></radialGradient>
    <clipPath id="lp-left-clip"><path d="M0 0h337l310 388v250L0 842z"/></clipPath>
    <clipPath id="lp-right-clip"><path d="M1136 0h304v845L788 639V373z"/></clipPath>
  </defs>
  <path d="M0 0h1440v900H0z" fill="url(#lp-sky)"/>
  <ellipse cx="720" cy="431" rx="330" ry="282" fill="url(#lp-peach)" opacity=".56"/>
  <path d="M412 107h138v521H412zm189 58h72v468h-72zm97-28h52v514h-52zm92-84h119v573H790z" fill="#514453"/>
  <path d="M513 206h56v441h-56zm54 107h69v346h-69zm97-56h50v400h-50zm71 72h66v318h-66zm83-120h77v440h-77z" fill="#6a5360"/>
  ${streetBuildings()}
  <path d="M698 151v-25h50v25m-111 77v-8m123 110v-20m-58-55h9m29 0h13m-83 98h13m109-75h9" stroke="#f1b092" stroke-width="3" opacity=".46"/>
  <path d="M0 786 637 618l157-2 646 160v124H0z" fill="url(#lp-road)"/>
  <ellipse cx="475" cy="812" rx="340" ry="90" fill="url(#lp-mint)" transform="rotate(-13 475 812)" opacity=".77"/>
  <ellipse cx="971" cy="815" rx="358" ry="116" fill="url(#lp-peach)" transform="rotate(13 971 815)" opacity=".7"/>
  <ellipse cx="751" cy="711" rx="185" ry="56" fill="url(#lp-plum)"/>
  <path d="M69 834 656 640m702 195L774 639M578 900l129-253m138 253L734 648" stroke="#d0979d" stroke-width="1.6" stroke-opacity=".29" fill="none"/>
  <path d="m707 704 8-20 5 1-3 19zm-12 46 7-21 10 1-4 19zm-19 68 9-35 15 1-5 32zm-23 82 12-40 21-1-7 41z" fill="#f4c8aa" opacity=".28"/>
  <path d="M0 0h337l310 388v250L0 842z" fill="url(#lp-left)"/>
  <g clip-path="url(#lp-left-clip)">
    <path d="M85 0h123v766L85 800zm210 0 92 49v694l-92 23zm183 144 90 161v353l-90 44z" fill="#282632" opacity=".43"/>
    ${windows(0,52,531,10,7,25)}
    <path d="M0 110l662 300M0 220l662 232M0 340l662 158M0 460l662 88M0 580l662 10" fill="none" stroke="#302837" stroke-width="12" opacity=".7"/>
    <ellipse cx="280" cy="473" rx="360" ry="226" fill="url(#lp-mint)" opacity=".6"/>
    <ellipse cx="144" cy="306" rx="307" ry="290" fill="url(#lp-peach)" opacity=".54"/>
    ${row(17,692,104,1,9)}
  </g>
  <path d="M1136 0h304v845L788 639V373z" fill="url(#lp-right)"/>
  <g clip-path="url(#lp-right-clip)">
    <path d="M1303 0h119v843l-119-42zm-199 77 108-77v775l-108-37zm-177 168 55-74v554l-55-28z" fill="#282534" opacity=".4"/>
    ${windows(878,253,581,11,7,-20)}
    <path d="M786 413 1440 87M786 455l654-256M786 496l654-177M786 538l654-104M786 580l654-27" fill="none" stroke="#312a3b" stroke-width="11" opacity=".61"/>
    <ellipse cx="1180" cy="374" rx="295" ry="267" fill="url(#lp-peach)" opacity=".66"/>
    <ellipse cx="1348" cy="501" rx="284" ry="285" fill="url(#lp-plum)" opacity=".84"/>
    ${row(1325,706,102,-1,9)}
  </g>
  <path d="M0 823 647 625v13L0 856zm788-195 652 194v33L788 643z" fill="#806c7d" opacity=".68"/>
  <path d="M278 0q263 236 651 57M310 0q295 232 763 92M414 120q291 168 629 73" fill="none" stroke="#25232e" stroke-width="2.5" opacity=".67"/>
  <g transform="translate(718 642)"><path d="M-36 32v-20l16-7 13-19h37l13 19 17 8v19z" fill="#7e6575"/><path d="m-11 5 9-13 32-1 9 14z" fill="#3d3c55"/><path d="M-30 16h13v5h-13zm73 0h13v5H43z" fill="#f89c90"/><path d="M-28 32h12v6h-12zm66 0h14v6H38z" fill="#241f2e"/></g>
  <g transform="translate(648 555) scale(.62)"><path d="M0 0q0-12 12-14h45Q69-11 69 0v104H0Z" fill="#a36d77"/><path d="M5 0h59v25H5zm0 34h59v28H5z" fill="#e0b09a"/><path d="M8 77h13v4H8zm39 0h13v4H47z" fill="#f5c398"/></g>
  <g fill="none" stroke-linecap="round">
    <path d="M58 764q205-58 376-55m-288 77q155-42 235-47m519-42q172 13 369 83M1007 752q137 19 286 58" stroke="#fec18b" stroke-width="10" opacity=".26"/>
    <path d="M342 849q171-53 271-56m-160 70q110-23 190-39m183-63q135 18 234 58" stroke="#77e3d0" stroke-width="12" opacity=".34"/>
    <path d="M920 803q124 29 242 65m-756-93q145-42 199-44" stroke="#f980a4" stroke-width="9" opacity=".37"/>
  </g>
  <ellipse cx="299" cy="401" rx="299" ry="196" fill="url(#lp-verm)" opacity=".53"/>
  <ellipse cx="1100" cy="532" rx="341" ry="227" fill="url(#lp-verm)" opacity=".49"/>
  ${traffic()}
`;

const middle = [
  ['金行', 610, 383, 57, 27, 'jadeOld', 0], ['戲院', 693, 492, 63, 27, 'straw', -3],
  ['茶室', 625, 553, 60, 25, 'ruby', 2], ['藥房', 751, 547, 64, 27, 'straw', -4],
  ['百貨', 807, 357, 89, 39, 'jadeOld', -5, {frame:'rails'}],
  ['粥麵', 578, 481, 83, 32, 'straw', 3, {frame:'rails'}],
  ['茶|室', 848, 387, 41, 93, 'vermilion', 0, {frame:'box',trim:'straw'}],
  ['理|髮', 943, 384, 44, 109, 'jadeOld', 4, {frame:'rails'}],
  ['鐘錶', 513, 493, 112, 37, 'straw', 5, {frame:'box',trim:'ruby'}, -76],
  ['餅家', 815, 516, 123, 41, 'straw', -7, {frame:'corner',trim:'jadeOld'}, 109],
  ['酒家', 506, 536, 100, 37, 'vermilion', 5, {frame:'rails'}, -90],
  ['冰|室', 424, 378, 68, 145, 'straw', -1, {frame:'box',trim:'vermilion'}, -109],
  ['旅館', 861, 457, 181, 62, 'vermilion', -5, {frame:'box',trim:'straw'}, 263],
  ['華|興|金|行', 1093, 182, 79, 306, 'vermilion', 3, {frame:'box',trim:'jadeOld'}, 220],
  ['金寶酒家', 253, 328, 391, 87, 'vermilion', 2, {form:'outline',frame:'corner',trim:'straw',small:'夜總會'}, -124],
  ['餐廳', 1029, 535, 204, 60, 'straw', -7, {frame:'corner',trim:'jadeOld',small:'粥麵'}, 234],
];
const close = [
  ['大酒樓', 824, 299, 285, 95, 'ruby', -4, {form:'outline',frame:'box',trim:'straw',small:'粥麵專營',smallTint:'straw'}, 320],
  ['戲|院', 107, 128, 108, 245, 'vermilion', -2, {frame:'box',trim:'straw'}, -126],
  ['大|酒|家', 1306, 93, 153, 426, 'straw', 4, {form:'outline',frame:'box',trim:'ruby'}, 213],
  ['百貨', -60, 508, 275, 78, 'vermilion', 7, {frame:'corner',trim:'jadeOld'}, -180],
];
const rooftop = [
  ['鐘錶', 463, 610, 70, 29, 'straw', 2], ['冰室', 536, 584, 63, 26, 'jadeOld', 0],
  ['旅館', 645, 568, 81, 31, 'straw', 0, {frame:'rails'}],
  ['藥房', 779, 643, 73, 30, 'jadeOld', -2],
  ['茶|室', 977, 512, 48, 108, 'straw', 2, {frame:'box',trim:'ruby'}],
  ['餅家', 605, 670, 90, 35, 'vermilion', 2], ['餐廳', 750, 596, 112, 44, 'vermilion', 3],
  ['金行', 878, 575, 115, 44, 'straw', -2, {frame:'box',trim:'vermilion'}],
  ['酒樓', 244, 549, 138, 59, 'straw', 3, {frame:'corner',trim:'ruby'}],
  ['百貨', 22, 522, 162, 66, 'vermilion', 1, {frame:'rails'}],
  ['戲|院', 1103, 455, 100, 208, 'vermilion', 2, {frame:'box',trim:'straw'}, -45],
  ['旅館', 1216, 502, 145, 63, 'jadeOld', -4, {frame:'rails'}],
  ['金寶酒家', 83, 672, 303, 78, 'vermilion', -5, {form:'outline',frame:'corner',trim:'straw',small:'夜總會'}],
  ['夜香港', 1204, 692, 231, 74, 'ruby', 6, {frame:'corner',trim:'straw'}],
];

const contextualized = (svg, scope) => svg.replace(/(id="|href="#|url\(#)([\w-]+)/g, (_, lead, id) => lead + scope + '-' + id);

export function prologueSkyline() {
  return `<div class="lp-city" aria-hidden="true">
    ${svgLayer('lp-distance', skylineArt())}
    ${svgLayer('lp-roof-signs', signs(rooftop, 'skyline'))}
    <div class="lp-sky-grade"></div>
  </div>`;
}

export function prologueStreet(shot) {
  return contextualized(`<div class="lp-city" aria-hidden="true">
    ${svgLayer('lp-distance', distance)}
    ${svgLayer('lp-middle', signs(middle, 'lpm'))}
    ${svgLayer('lp-near', signs(close, 'lpn'))}
    <img class="lp-pedestrians" src="./assets/characters/street-figures.svg" alt="" decoding="async">
    <div class="lp-street-grade"></div>
  </div>`, shot);
}

// The face and reflection share the painted street's muted violet shadows.
function signBacking(id, width, height, light) {
  const shaped = id === 'chain-pawn';
  const outline = shaped
    ? 'M50 1 Q60 21 97 18 Q100 47 75 59 C92 82 76 100 50 100 C25 100 8 81 25 59 Q2 46 2 18 Q34 23 50 1Z'
    : 'M-3 -8 L102 -5 L102 106 L-3 109Z';
  return `<defs><linearGradient id="${id}-veil" x1="0" y1="1" x2=".8" y2="0">
      <stop stop-color="#788ac0" stop-opacity=".81"/><stop offset=".45" stop-color="#5d587f" stop-opacity=".88"/>
      <stop offset="1" stop-color="${light}" stop-opacity=".45"/></linearGradient></defs>
    <path transform="scale(${width/100} ${height/100})" d="${outline}" fill="url(#${id}-veil)" stroke="${light}" stroke-opacity=".68" stroke-width=".68" vector-effect="non-scaling-stroke"/>`;
}

// Two overlapping pools: airborne light below the tubes and reflected light
// on the façade at the bracket end. Grain is generated once in scene space.
function signAtmosphere(id, width, height, arm) {
  const colors = {
    bank: ['#ffd58a','#ff9574','#ca7499'],
    karaoke: ['#ffe59d','#fd94c1','#95b7ff'],
    pawn: ['#ffe0a2','#ffa06e','#da8190'],
    'chain-pawn': ['#ffdf90','#87eed5','#799adc'],
    sauna: ['#ffe58c','#95e6dc','#9b9fe9'],
    tailor: ['#ffc77d','#ee96b2','#99cfff'],
  }[id];
  let seed = [...id].reduce((value, letter) => value * 31 + letter.charCodeAt(0) >>> 0, 7);
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const wallOnLeft = arm < 0;
  const span = Math.sqrt(width * height);
  const pools = [
    {x:width * (wallOnLeft ? .63 : .37), y:height * .98, rx:width * .79, ry:span * .55, turn:wallOnLeft ? -8 : 8},
    {x:(wallOnLeft ? 0 : width) + arm * .42, y:height * .43, rx:Math.abs(arm) * .85, ry:span * .69, turn:wallOnLeft ? 14 : -14},
  ];
  return pools.map(({x,y,rx,ry,turn},index) => {
    const key = 'lp-dust-' + id + index;
    const [warm, mid, cool] = colors;
    const paths = ['', '', ''];
    const count = Math.round(rx * ry * .24);
    for (let n = 0; n < count; n++) {
      const u = random() * 2 - 1, v = random() * 2 - 1;
      const falloff = 1 - u*u - v*v;
      const clustering = .63 + .32*Math.sin(8*u + 2*Math.sin(6*v) + index);
      if (falloff <= 0 || random() > falloff * clustering) continue;
      const size = Math.floor(random() ** 2 * paths.length);
      paths[size] += `M${(u*rx).toFixed(2)} ${(v*ry).toFixed(2)}h.03`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${turn})">
      <defs>
        <radialGradient id="${key}-air"><stop stop-color="${index ? cool : warm}" stop-opacity=".38"/><stop offset=".52" stop-color="${mid}" stop-opacity=".12"/><stop offset="1" stop-color="${cool}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${key}-color" gradientUnits="userSpaceOnUse" x1="${-rx*.8}" y1="${-ry*.35}" x2="${rx*.8}" y2="${ry*.6}"><stop stop-color="${index ? cool : warm}"/><stop offset=".56" stop-color="${mid}"/><stop offset="1" stop-color="${index ? warm : cool}"/></linearGradient>
      </defs>
      <ellipse rx="${rx}" ry="${ry}" fill="url(#${key}-air)"/>
      <g fill="none" stroke="url(#${key}-color)" stroke-linecap="round">
        ${paths.map((d,k) => `<path d="${d}" stroke-width="${[.43,.67,.91][k]}" opacity="${[.38,.54,.68][k]}"/>`).join('')}
      </g>
    </g>`;
  }).join('');
}

// Keep the hand-painted face and its oblique edges together. Grain is clipped
// to the existing alpha so it never introduces a new rectangular backing.
function paintedFace(id, width, height) {
  return `<defs><filter id="${id}-surface" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="2" seed="9"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope=".18"/></feComponentTransfer>
    <feComposite in2="SourceGraphic" operator="in"/>
    <feBlend in2="SourceGraphic" mode="soft-light"/>
  </filter></defs>
  <image href="./assets/street-signs/${id}.png" width="${width}" height="${height}" filter="url(#${id}-surface)"/>`;
}

// Artwork stays registered to its glass halo as the camera passes the bracket.
function drawnFixture({id, x, y, depth, width, height, angle, arm}) {
  const tints = {
    tailor:['#ffcf88','#f9da86','#c0edff'], bank:['#ffda91','#ffc4a4','#efb6de'],
    pawn:['#ffe885','#ffba88','#f6aabd'], 'chain-pawn':['#a8f7d7','#ffdf89','#bdd2ff'],
    sauna:['#aeefda','#ffe49c','#bedcff'], karaoke:['#ffc3d7','#ffe39c','#c2b6ff'],
  };
  const [rim, warm, cool] = tints[id];
  const bars = (streetTubes[id] ?? []).map(([color, path]) =>
    `<path fill="${color}" stroke="${color}" stroke-width=".36" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill-rule="evenodd" d="${path}"/>`
  ).join('');
  const tubeLayer = bars ? `<defs><g id="${id}-bars" transform="scale(${width/100} ${height/100})">${bars}</g></defs>
    <use href="#${id}-bars" filter="url(#${id}-bloom)" opacity=".62"/>
    <use href="#${id}-bars"/>` : '';
  const ink = id === 'tailor'
    ? `<linearGradient id="${id}-ink" x2="0" y2="1"><stop offset=".52" stop-color="${warm}"/><stop offset=".52" stop-color="${cool}"/></linearGradient>`
    : `<linearGradient id="${id}-ink" x2=".12" y2="1"><stop stop-color="${warm}"/><stop offset=".52" stop-color="#fff1bb"/><stop offset="1" stop-color="${cool}"/></linearGradient>`;
  const lettering = `<use href="#${id}-letters" transform="scale(${width/100} ${height/100})" fill="url(#${id}-ink)" stroke="url(#${id}-ink)" stroke-width=".25" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  const face = id === 'bank' || id === 'pawn' ? paintedFace(id,width,height)
    : `${signBacking(id,width,height,rim)}${tubeLayer}<g filter="url(#${id}-bloom)" opacity=".75">${lettering}</g>${lettering}`;
  const wall = arm < 0 ? arm : width + arm;
  return `<svg class="lp-passing-sign" aria-hidden="true" data-x="${x}" data-y="${y}" data-depth="${depth}" data-size="${width/1120}"
      style="--sign-x:${x*100}%;--sign-y:${y*100}%;--sign-width:${width/11.2}%" viewBox="0 0 ${width} ${height}">
    <defs>
      ${ink}
      <filter id="${id}-bloom" x="-30%" y="-55%" width="160%" height="210%"><feGaussianBlur stdDeviation="1.55"/></filter>
      <path id="${id}-letters" d="${streetLettering[id]}" fill-rule="evenodd"/>
    </defs>
    <g transform="rotate(${angle} ${width/2} ${height/2})">
      ${signAtmosphere(id,width,height,arm)}
      ${signBracket(width,height,wall)}
      ${face}
    </g>
  </svg>`;
}

export function passingSigns() {
  const fixtures = [
    {id:'karaoke', x:.57, y:.63, depth:20, width:96, height:48, angle:2, arm:90},
    {id:'pawn', x:.70, y:.48, depth:16, width:39, height:39*179/115, angle:0, arm:114},
    {id:'chain-pawn', x:.405, y:.34, depth:14, width:59, height:82, angle:-3, arm:-124},
    {id:'sauna', x:.72, y:.31, depth:12, width:157, height:42.4, angle:3, arm:130},
    {id:'tailor', x:.26, y:.42, depth:11, width:185, height:56.8, angle:-3, arm:-128},
    {id:'bank', x:.79, y:.16, depth:9.5, width:184, height:184*80/292, angle:0, arm:208},
  ];
  const ice = `<svg class="lp-passing-sign" aria-hidden="true" data-x=".80" data-y=".28" data-depth="8" data-size=".052" viewBox="-12 -12 82 168">
    ${signs([['冰|室',0,0,58,144,'jadeOld',-3,{frame:'rails',trim:'honey'},150]],'pass-ice')}
  </svg>`;
  const sammy=sammysPrologueMark().replace('class="lp-sammy-svg"',
    'class="lp-passing-sign lp-street-cow" data-x=".572" data-y=".444" data-depth="24" data-size=".095" style="--sign-x:57.2%;--sign-y:44.4%;--sign-width:9.5%"')
    .replaceAll('sammy-', 'street-sammy-');
  return sammy + fixtures.map(drawnFixture).join('') + ice;
}

export function sammysPrologueMark(paper = false) {
  return `<svg class="lp-sammy-svg" viewBox="43 59 910 741" aria-hidden="true">
    ${paper ? '' : `<g class="lp-cow-bracket" fill="none" stroke-linejoin="round">
      <path d="M690 145H2210M664 422H2210M1160 422L1440 145M1310 145L1585 422M2155 105V465" stroke="#302e44" stroke-width="32"/>
      <path d="M690 132H2210M664 410H2210M1160 410L1440 133M1310 132L1585 410M2144 105V465" stroke="#aa96ad" stroke-width="7"/>
      <path d="M760 152H1210M704 428H1088" stroke="#f2bf93" stroke-width="5"/>
    </g>`}
    <path class="lp-cow-board" d="${cowOutline}"/>
    <path class="lp-cow-line" d="${cowOutline}"/>
    <path class="lp-cow-line lp-cow-detail" d="${cowDetails}"/>
    <ellipse class="lp-cow-line lp-cow-pupil" cx="823" cy="141" rx="9" ry="10"/>
    ${paper ? '' : `<g class="lp-cow-type">
      <g transform="translate(192 191) rotate(-4 220 65) scale(1 1.23)">${tubeLight('sammy-name',handDrawnLine('SAMMY’S',66),'mint',9,11,true)}</g>
      <g transform="translate(197 328) rotate(-4 229 42) scale(.82 .88)">${tubeLight('sammy-kitchen',handDrawnLine('KITCHEN LTD.',54),'mint',8.3,9,true)}</g>
      <g transform="translate(277 421) rotate(-3 134 30) scale(.58)">${tubeLight('sammy-chinese',handDrawnLine('廳餐美森',108),'honey',6.6,10,true)}</g>
    </g>`}
  </svg>`;
}

export function studyCow(legScale = 1) {
  // Split the same drawing below the belly so the distance comparison
  // changes leg length while retaining the same head and body.
  const figure = `<path d="${cowOutline}"/><path d="${cowDetails}"/><ellipse cx="823" cy="141" rx="8" ry="9"/>`;
  return `<svg viewBox="40 55 920 750" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <svg x="40" y="55" width="920" height="491" viewBox="40 55 920 491" overflow="hidden">${figure}</svg>
    <g transform="translate(0 546) scale(1 ${legScale})"><svg x="40" y="0" width="920" height="259" viewBox="40 546 920 259" overflow="hidden">${figure}</svg></g>
  </svg>`;
}
