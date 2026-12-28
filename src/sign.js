import {paintSign,hangPaintedSign} from './sign-paint.js';
import {cowOutline, frontLegStroke} from './prologue-art.js';
import {legShape, signParts} from './cow-study.js';

export const foreleg = amount => legShape('M710 487 '+frontLegStroke, amount);

// The metal and the tubes use the same unprojected drawing, from the bench to the museum.
export function signBody(amount,id,bench=false){
  const shape=legShape(cowOutline,amount);
  const parts=signParts(amount);
  if(bench){
    // The actual textured foreleg is already in the scene. Leave the rest of
    // the outline open at both electrodes, including the original closing seam.
    parts[0]=parts[0].replace(shape,shape.replace(legShape(frontLegStroke,amount),'M642 574').replace(/Z$/,''));
  }
  const edge=bench?24:12;
  return `<defs>
    <linearGradient id="${id}-enamel" x1="8%" y1="0%" x2="72%" y2="100%">
      <stop stop-color="#59484a"/><stop offset=".23" stop-color="#3a2a2b"/><stop offset=".57" stop-color="#30232a"/><stop offset=".87" stop-color="#3d323c"/><stop offset="1" stop-color="#594142"/>
    </linearGradient>
    <linearGradient id="${id}-lip" x2="0" y2="1"><stop stop-color="#786377"/><stop offset=".53" stop-color="#201b28"/><stop offset="1" stop-color="#4d4457"/></linearGradient>
    <pattern id="${id}-dust" patternUnits="userSpaceOnUse" width="236" height="236"><image href="./assets/ui/prologue-grain.svg" width="236" height="236"/></pattern>
    <path id="${id}-cut" d="${shape}"/>
    ${parts.map((part,i)=>`<g id="${id}-tube-${i}">${part}</g>`).join('')}
  </defs>
  <g stroke-linejoin="round" stroke-width="${edge}">
    <use href="#${id}-cut" transform="translate(12 10)" fill="#211a24" stroke="#181825"/>
    <use href="#${id}-cut" transform="translate(7 6)" fill="#282330" stroke="url(#${id}-lip)"/>
    <use href="#${id}-cut" fill="url(#${id}-enamel)" stroke="url(#${id}-enamel)"/>
    ${bench?'':`<use href="#${id}-cut" fill="url(#${id}-dust)" stroke="url(#${id}-dust)" opacity=".22" style="mix-blend-mode:soft-light"/>`}
  </g>
  <g class="installed-tubes" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${parts.map((_,i)=>{
      const ref=`#${id}-tube-${i}`;
      return `<g class="sign-part part-${i}">
        <use href="${ref}" class="pipe-seat" transform="translate(1.6 3.4)"/>
        <use href="${ref}" class="pipe-silver"/>
        <use href="${ref}" class="pipe-glint" transform="translate(-.6 -.9)"/>
        ${bench?'':`<g class="sign-current"><use href="${ref}" class="sign-halo"/><use href="${ref}" class="sign-haze"/><use href="${ref}" class="sign-wire"/></g>`}
      </g>`;
    }).join('')}
  </g>`;
}

export function finishedSign(amount,id){
  return `<svg class="finished-sign" viewBox="35 45 940 790" aria-hidden="true">${signBody(amount,id)}</svg>`;
}

export function updateSigns(amount){
  const hosts=[...document.querySelectorAll('.install-sign, .landmark')];
  if(!hosts.length || hosts.every(el=>el.dataset.amount===String(amount)))return;
  const sample=document.createElement('template');
  sample.innerHTML=finishedSign(amount,'plate');
  let paint;
  try{
    paint=paintSign(sample.content.firstElementChild);
  }catch(error){
    console.warn('Using the SVG neon drawing',error);
  }
  hosts.forEach((host,i)=>{
    host.dataset.amount=amount;
    if(paint)hangPaintedSign(host,paint);
    else host.innerHTML=finishedSign(amount,'sammy-'+i);
  });
}
