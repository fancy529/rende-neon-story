import { cowOutline, cowDetails } from './prologue-art.js';

export function legShape(source, amount) {
  const ratio = .53 + .60 * amount;
  return source.replace(/(\d+) (\d+)/g, (pair, x, y) =>
    +y <= 546 ? pair : x + ' ' + (546 + (y - 546) * ratio).toFixed(2));
}
export function pencilCow(amount) {
  return '<path d="'+legShape(cowOutline,amount)+'"/><path d="'+legShape(cowDetails,amount)+'"/><ellipse cx="823" cy="141" rx="8" ry="9"/>';
}

import {handDrawnLine} from './neon-lettering.js';
export function signParts(amount) {
  const english = '<g transform="translate(192 191) rotate(-4 220 65) scale(1 1.23)">'+handDrawnLine('SAMMY’S',66)+'</g>'+
    '<g transform="translate(197 328) rotate(-4 229 42) scale(.82 .88)">'+handDrawnLine('KITCHEN LTD.',54)+'</g>';
  const chinese = '<g transform="translate(277 421) rotate(-3 134 30) scale(.58)">'+handDrawnLine('廳餐美森',108)+'</g>';
  return [pencilCow(amount),english,chinese];
}
