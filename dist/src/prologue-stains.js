const city = {
  washes: [
    ['#ffcf57', '#ed8742', 'M-42 -43H866C825 38 759 45 751 118C744 186 670 160 641 225C615 286 539 268 494 318C443 376 374 339 309 375C245 410 217 371 150 393C92 410 65 438-42 424Z'],
    ['#ee3d61', '#ce577f', 'M1080 -75V541C977 478 969 406 904 383C833 357 844 300 773 279C703 259 697 202 716 166C743 117 694 83 752 39C808 -5 881 17 902-75Z'],
    ['#45ad91', '#267b87', 'M-58 527C72 498 93 432 172 440C236 447 270 393 343 416C412 438 477 397 538 447C577 478 631 460 668 502C720 560 799 473 852 522C927 596 988 524 1060 543V688H-58Z'],
    ['#523b94', '#ad5489', 'M-45 348C24 333 48 293 105 318C147 337 145 386 200 407C244 425 265 476 224 496C190 513 144 462 84 480C33 496 2 468-45 481Z'],
    ['#c04a80', '#db6989', 'M614 133C626 124 645 126 652 138C663 158 641 174 621 167C602 161 602 145 614 133ZM829 324C850 312 872 326 865 343C857 364 832 357 818 350C810 342 817 333 829 324Z'],
  ],
  exposure: 'M1005 -34V590C945 584 916 525 881 544C837 573 794 493 744 480C684 467 714 415 671 392C609 359 663 307 621 291C581 274 630 212 612 170C588 112 664 60 646-34Z',
};

const street = {
  washes: [
    ['#ffd65d', '#dca43f', 'M-56-38H1057V251C990 221 947 283 878 260C815 239 807 323 732 302C668 283 664 353 597 337C528 320 495 386 439 363C372 336 319 407 257 399C192 391 170 460 98 447C30 435 6 492-56 470Z'],
    ['#78a86a', '#478e6a', 'M-45 510C42 500 51 453 130 471C192 486 226 411 305 425C374 438 385 378 456 402C515 422 555 369 622 382C690 395 710 327 776 351C837 371 859 295 919 321C975 347 1015 272 1064 294V689H-45Z'],
    ['#d7c878', '#86a46b', 'M759 79C822 57 883 89 875 132C869 170 821 155 803 185C781 209 727 201 717 171C706 135 724 97 759 79Z'],
    ['#b45849', '#c08052', 'M1044 138C994 137 963 157 962 191C961 223 1003 229 1005 265C1006 282 1027 291 1044 285ZM234 344C253 331 271 346 261 360C249 374 227 373 223 361C222 355 228 348 234 344Z'],
  ],
  exposure: 'M1040-27V674C981 664 960 584 914 571C872 559 840 565 833 527C823 468 757 494 766 436C777 376 699 365 715 306C727 260 657 258 671 198C683 150 645 96 683 73C709 55 711 12 731-27Z',
};

const treatments = { city, street };

export function filmDye(key) {
  const { washes } = treatments[key];
  return `<svg class="lp-film-dye" viewBox="0 0 1000 640" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <filter id="lp-dye-${key}" x="-10%" y="-15%" width="120%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency=".011 .018" numOctaves="4" seed="${key === 'city' ? 11 : 5}" result="ripples"/>
        <feDisplacementMap in="SourceGraphic" in2="ripples" scale="33" xChannelSelector="R" yChannelSelector="G" result="uneven"/>
        <feGaussianBlur in="uneven" stdDeviation="17" result="wash"/>
        <feComponentTransfer in="wash" result="bleed"><feFuncA type="linear" slope=".40"/></feComponentTransfer>
        <feGaussianBlur in="uneven" stdDeviation="2.8" result="pigment"/>
        <feMerge><feMergeNode in="bleed"/><feMergeNode in="pigment"/></feMerge>
      </filter>
      ${washes.map(([color, edge], index) => `<linearGradient id="lp-dye-${key}-${index}" x2="63%" y2="100%">
        <stop stop-color="${color}" stop-opacity=".94"/>
        <stop offset=".55" stop-color="${color}" stop-opacity=".80"/>
        <stop offset="1" stop-color="${edge}" stop-opacity=".29"/>
      </linearGradient>`).join('')}
    </defs>
    <g filter="url(#lp-dye-${key})">
      ${washes.map(([, , path], index) => `<path d="${path}" fill="url(#lp-dye-${key}-${index})"/>`).join('')}
    </g>
  </svg>`;
}

export function exposureMask(key) {
  const { exposure } = treatments[key];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 640" preserveAspectRatio="none">
    <defs>
      <linearGradient id="light" x1="100%" y1="15%" x2="0%" y2="85%">
        <stop stop-color="white" stop-opacity=".94"/>
        <stop offset=".63" stop-color="white" stop-opacity=".76"/>
        <stop offset="1" stop-color="white" stop-opacity=".14"/>
      </linearGradient>
      <filter id="bleed" x="-15%" y="-10%" width="130%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency=".010 .018" numOctaves="3" seed="8" result="ripples"/>
        <feDisplacementMap in="SourceGraphic" in2="ripples" scale="27" xChannelSelector="R" yChannelSelector="G"/>
        <feGaussianBlur stdDeviation="16"/>
      </filter>
    </defs>
    <path d="${exposure}" fill="url(#light)" filter="url(#bleed)"/>
  </svg>`;
  return `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
}
