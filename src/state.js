export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const mix = (start, end, amount) => start + (end - start) * amount;
export const ramp = (value, start, end) => clamp((value - start) / (end - start));
export const moduleNames = ['牛形轮廓', '英文灯管', '中文灯管'];
export const initial = { legs: 30, distant: false, design: false, enteredWorkshop:false, craftIndex:0, trace: 0, heat: 0, seal: 0, bend: 0, blow: false, modules: [], tested: false, lit: false, found: false, shop: { name:'', kind:'sweet', color:'acid', shape:'round', lit:false } };
const key = 'writing-with-light-v1';

export function craftCompletion(s){
  return [s.trace===1,s.heat===1,s.bend===1,s.seal===3,s.tested,s.modules.length===3];
}

export function validState(loaded) {
  const stored = loaded && typeof loaded === 'object' ? loaded : {};
  const next = { ...initial };
  for (const field of ['distant', 'design', 'blow', 'tested', 'lit', 'found']) next[field] = stored[field] === true;
  next.legs = Number.isFinite(stored.legs) ? clamp(stored.legs, 30, 95) : initial.legs;
  next.trace = Number.isFinite(stored.trace) ? clamp(stored.trace) : 0;
  next.heat = Number.isFinite(stored.heat) ? clamp(stored.heat) : 0;
  next.bend = Number.isFinite(stored.bend) ? clamp(stored.bend) : 0;
  next.seal = Number.isInteger(stored.seal) ? clamp(stored.seal,0,3) : 0;
  next.modules = Array.isArray(stored.modules) ? [...new Set(stored.modules.filter(index => [0, 1, 2].includes(index)))] : [];
  next.enteredWorkshop=next.design && stored.enteredWorkshop!==false;
  const unfinished=craftCompletion(next).indexOf(false);
  const limit=unfinished<0?6:unfinished;
  next.craftIndex=Number.isInteger(stored.craftIndex)?clamp(stored.craftIndex,0,limit):limit;
  const shop = stored.shop ?? {};
  next.shop = {
    name: typeof shop.name === 'string' ? shop.name.trim().slice(0, 10) : '',
    kind: ['sweet', 'tailor', 'books'].includes(shop.kind) ? shop.kind : initial.shop.kind,
    color: ['acid', 'rose', 'blue'].includes(shop.color) ? shop.color : initial.shop.color,
    shape: ['round', 'square', 'capsule'].includes(shop.shape) ? shop.shape : initial.shop.shape,
    lit: shop.lit === true,
  };
  if (next.bend < .9) next.blow = false;
  return next;
}

export const state = (() => {
  try { return validState(JSON.parse(localStorage.getItem(key))); } catch { return validState(); }
})();

export function resetStory() {
  Object.assign(state, validState());
  save();
}

export function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
}

export function bendPath(amount) {
  const curve = clamp(amount);
  return `M98 162 H300 C${mix(331, 383, curve)} 162 ${mix(367, 410, curve)} ${mix(162, 200, curve)} 410 ${mix(162, 249, curve)} L410 ${mix(162, 363, curve)}`;
}

export const tubeEnd = (amount) => mix(162, 363, clamp(amount));
