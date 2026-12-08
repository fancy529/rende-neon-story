import { exposureMask, filmDye } from './prologue-stains.js';

export const filmPhotos = {
  city: {
    file: 'prologue-peak-2008.jpg',
    alt: '从太平山俯瞰维港，近处住宅楼与远处的中环高楼层层相叠',
    author: 'Base64',
    source: 'Hong_Kong_Night_Skyline_non-HDR.jpg',
    license: 'CC BY-SA 3.0',
    terms: 'by-sa/3.0',
  },
  street: {
    file: 'prologue-nathan-2007.jpg',
    alt: '香港弥敦道上悬挂的繁体霓虹招牌与夜间车流',
    author: 'Eckhard Pecher',
    source: 'Kowloon_Nathan_Road_2007.JPG',
    license: 'CC BY 2.5',
    terms: 'by/2.5',
  },
};

export function filmCredit(key) {
  const { author, source, license, terms } = filmPhotos[key];
  return `<a href="https://commons.wikimedia.org/wiki/File:${source}" target="_blank" rel="noopener noreferrer">${author} 摄</a> · <a href="https://creativecommons.org/licenses/${terms}/" target="_blank" rel="noopener noreferrer">${license}</a> · 裁切、叠印与调色`;
}

export function filmFrame(key) {
  const { file, alt } = filmPhotos[key];
  const image = `./assets/backgrounds/${file}`;
  return `<div class="lp-film lp-film--${key}">
    <img class="lp-exposure" src="${image}" alt="${alt}" ${key === 'city' ? 'fetchpriority="high"' : 'loading="lazy"'}>
    <div class="lp-film-leak" aria-hidden="true"></div>
    <img class="lp-reexposure" style="--lp-exposure-mask: ${exposureMask(key)}" src="${image}" alt="" aria-hidden="true" ${key === 'city' ? '' : 'loading="lazy"'}>
    ${filmDye(key)}
    <div class="lp-film-grain" aria-hidden="true"></div>
    <div class="lp-film-dust" aria-hidden="true"></div>
    <svg width="0" height="0" class="lp-film-filter" aria-hidden="true" focusable="false">
      <filter id="lp-halation-${key}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .48 .42 .1 0 0" result="luma"/>
        <feComponentTransfer in="luma" result="lights"><feFuncA type="linear" slope="3.3" intercept="-1.27"/></feComponentTransfer>
        <feGaussianBlur in="lights" stdDeviation="8" result="soft"/>
        <feFlood flood-color="${key === 'city' ? '#ff7a35' : '#ffd46f'}" flood-opacity=".94" result="tint"/>
        <feComposite in="tint" in2="soft" operator="in" result="bloom"/>
        <feBlend in="SourceGraphic" in2="bloom" mode="screen"/>
      </filter>
    </svg>
  </div>`;
}
