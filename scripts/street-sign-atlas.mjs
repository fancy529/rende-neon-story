// Rasterize the same eight illustrated fixtures used in the static street view.
import { passingSigns } from '../src/prologue-art.js';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(new URL('../work/prologue-render/package.json', import.meta.url));
const {Resvg} = require('@resvg/resvg-js');

const cell = 640;
const tiles = Array.from(passingSigns().matchAll(/<svg\b[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/g), ([,box,art], i) => {
  const [x,y,w,h] = box.split(' ').map(Number);
  const span = Math.max(w,h)*3.8;
  const view = [x+(w-span)/2,y+(h-span)/2,span,span].join(' ');
  return `<svg x="${i%3*cell}" y="${Math.floor(i/3)*cell}" width="${cell}" height="${cell}" viewBox="${view}">${art}</svg>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${3*cell}" height="${3*cell}"><style>.lp-cow-board{fill:#1b2022;opacity:.92}.lp-cow-line{fill:none;stroke:#fff3dc;stroke-width:10;stroke-linejoin:round;stroke-linecap:round}.lp-tube-spill{opacity:.2}.lp-tube-fringe{opacity:.4}</style>${tiles.join('')}</svg>`;
writeFileSync('public/assets/street-signs/street-atlas.png',new Resvg(svg.replace(/href="\.\/assets\/street-signs\/(bank|pawn)\.png"/g, (_, id) => {
  const png = readFileSync(`public/assets/street-signs/${id}.png`);
  return `href="data:image/png;base64,${png.toString('base64')}"`;
})).render().asPng());
