export const bullPath = (legs = 56) => {
  const foot = 286 + (legs - 56) * .57;
  return `M18 167 Q19 155 34 147 L48 130 Q57 113 73 107 L58 88 Q59 81 72 85 L97 96 Q106 89 115 75 L120 51 Q133 60 137 78 Q178 52 242 62 Q310 60 364 51 Q411 45 448 65 Q470 77 478 99 Q481 115 481 137 Q490 160 494 190 L495 217 Q489 228 483 216 L478 192 L469 169 Q468 190 453 214 L451 ${foot - 16} L462 ${foot - 8} Q463 ${foot} 451 ${foot} L428 ${foot} L425 ${foot - 17} L425 222 Q416 227 406 227 L400 ${foot - 23} L410 ${foot - 14} Q415 ${foot - 6} 405 ${foot - 6} L383 ${foot - 6} L381 ${foot - 25} L381 226 Q331 245 266 233 Q223 228 191 224 L179 ${foot - 17} L188 ${foot - 8} Q190 ${foot} 177 ${foot} L153 ${foot} L151 ${foot - 17} L155 226 Q144 227 135 223 L121 ${foot - 20} L128 ${foot - 12} Q133 ${foot - 4} 122 ${foot - 4} L101 ${foot - 4} L100 ${foot - 23} L106 212 Q92 199 86 180 Q78 184 65 185 L45 193 Q33 193 28 185 L20 181 Q14 174 18 167Z`;
};

const lettering = (part, glow = true) => part === 'en'
  ? `<g class="sign-en${glow ? ' sign-glow' : ''}" text-anchor="middle"><text x="268" y="127">SAMMY’S</text><text class="sign-en-small" x="276" y="163">KITCHEN LTD.</text></g>`
  : `<g class="sign-cn${glow ? ' sign-glow' : ''}" text-anchor="middle"><text x="268" y="204">廳 餐 美 森</text></g>`;

export const bullInner = ({ legs = 56, mode = 'neon', part = 'all' } = {}) => `
  <g class="bull-art bull-${mode}">
    ${part === 'all' ? `<path class="bull-board" d="${bullPath(legs)}"/>` : ''}
    ${part === 'all' || part === 'cow' ? `<path class="bull-tube" d="${bullPath(legs)}"/><path class="bull-detail" d="M54 140q10-9 19 0q-9 9-19 0m-24 37q9 5 22 2"/>` : ''}
    ${part === 'all' || part === 'en' ? lettering('en') : ''}
    ${part === 'all' || part === 'cn' ? lettering('cn') : ''}
  </g>`;

export const bull = (options = {}) => `<svg viewBox="0 15 512 310" class="bull-svg" aria-hidden="true">${bullInner(options)}</svg>`;

export const street = (kind = '') => `
  <div class="street ${kind}" aria-hidden="true">
    <div class="street-plate"></div>
    <div class="street-atmosphere"></div>
    <div class="street-mid"><span class="neon blade blade-left">酒<br>家</span><span class="neon blade blade-right">夜<br>香<br>港</span><span class="neon blade blade-far">茶<br>室</span><span class="neon dusk-tube"></span></div>
    <div class="street-foreground"><div class="street-edge"></div><img src="./assets/characters/street-figures.svg" alt="" decoding="async"></div>
    <div class="street-grade"></div>
  </div>`;

export const icon = (name) => {
  const paths = {
    sound: '<path d="M3 9v6h4l5 4V5L7 9H3ZM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',
    mute: '<path d="M3 9v6h4l5 4V5L7 9H3Zm13 1 5 5m0-5-5 5"/>',
    list: '<path d="M4 6h16M4 12h16M4 18h11"/>',
    down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    book: '<path d="M3 5h6l3 2 3-2h6v14h-6l-3 2-3-2H3V5Zm9 2v14"/>',
    power: '<path d="M12 3v9m-5-6a8 8 0 1 0 10 0"/>',
    pin: '<path d="M12 21s6-6 6-11a6 6 0 0 0-12 0c0 5 6 11 6 11Zm0-9a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',
  };
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
};
