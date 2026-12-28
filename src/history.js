import {ramp} from './state.js';
import {sources} from './content.js';

// Dimensions reserve the image area before decoding. A viewport only removes
// the surrounding screenshot UI. Original image files are never resampled.
// Dates are events, not guesses about unrecorded shutter dates.
export const archiveRecords=[
  {
    file:'sammy-night.png',size:[1016,873],viewport:[74,25,880,735],
    title:'皇后大道西的夜晚',time:'2015 年拆卸前',place:'西营盘 · 皇后大道西 204–206 号',
    alt:'白色牛形灯管里，绿色英文和橙红色的森美餐厅店名在夜里亮起。',
    credit:'图片　M+，香港　·　森美餐厅捐赠，2013 年　·　© 森美餐厅',
    source:'object',subject:{x:.49,y:.50,width:.94}
  },
  {
    file:'sammy-lift.png',size:[878,658],viewport:[31,27,816,596],
    title:'牛形招牌离开街头',time:'2015 年',place:'西营盘 · 皇后大道西',
    alt:'工人乘黄色升降台来到牛形招牌前，拆卸悬在森美餐厅外的招牌。',
    credit:'摄影　周丽珊　·　© 森美餐厅　·　来源　M+ 杂志',source:'removal'
  },
  {
    file:'law-fu-kee.png',size:[878,605],viewport:[31,27,816,542],
    title:'一年后，罗富记的鱼形招牌也被拆下',time:'2016 年',place:'中环 · 摆花街 50 号',
    alt:'罗富记粥面专家的鱼形招牌拆卸现场，工人从黄色工程车上望向半空中的鱼。',
    credit:'摄影　M+，香港　·　罗富记粥面有限公司捐赠　·　来源　M+ 杂志',
    source:'removal'
  },
  {
    file:'queens-road-taxis.jpg',size:[667,1000],
    title:'馆藏影像 · 餐厅门前的的士',time:'2015 年拆卸前',place:'西营盘 · 皇后大道西',
    alt:'从招牌另一侧看过去，几辆红色的士从森美餐厅前驶过。',
    credit:'M+，香港　·　2015.304　·　© 森美餐厅',source:'object'
  },
  {
    file:'queens-road-bus.jpg',size:[667,1000],
    title:'馆藏影像 · 双层巴士驶过',time:'2015 年拆卸前',place:'西营盘 · 皇后大道西',
    alt:'牛形招牌高悬在马路上方，路灯下是一辆红色双层巴士。',
    credit:'M+，香港　·　2015.304　·　© 森美餐厅',source:'object'
  }
];

export const archiveSources=[...new Set(archiveRecords.map(r=>r.source))];
const number=n=>String(n).padStart(2,'0');
function photograph(record,index){
  const {file,size:[width,height],viewport=[0,0,width,height],alt,title,time,place,credit}=record;
  const [x,y,w,h]=viewport;
  return `<figure class="record" style="--ratio:${w/h}">
    <div class="record-photo">
      <img width="${width}" height="${height}" data-src="./assets/historical/${file}"
        style="width:${100*width/w}%;left:${-100*x/w}%;top:${-100*y/h}%"
        alt="${alt}" decoding="async" draggable="false">
    </div>
    <figcaption>
      <div><span class="record-number">${number(index+1)}</span>${title}</div>
      <p>${time}　·　${place}</p>
      <small>${credit}</small>
    </figcaption>
  </figure>`;
}

export function historicalSection(){
  return `<section id="history" aria-labelledby="history-heading" hidden>
    <div class="history-heading">
      <h2 id="history-heading">皇后大道西的那头牛</h2>
      <span>向下滚动，展开影像 ↓</span>
    </div>
    <div class="records">${archiveRecords.map(photograph).join('')}</div>
  </section>`;
}

// Only the optional credits dialog contains outbound links.
export function archiveCredits(){
  const links=archiveSources.map(key=>{
    const [label,url]=sources[key];
    const numbers=archiveRecords.map((r,i)=>r.source===key?number(i+1):null).filter(Boolean);
    return `<li>${numbers.join('、')}　<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></li>`;
  });
  return `<p>《皇后大道西的那头牛》影像出处</p><ul class="source-list">${links.join('')}</ul>`;
}

// The drawing and the filmstrip share a sticky frame. Reserve one viewport
// for the dissolve, then advance one horizontal pixel per vertical pixel.
export function createArchive(scene){
  const frame=scene.querySelector('.night-frame');
  const model=frame.querySelector('.museum-object .landmark');
  const history=frame.querySelector('#history');
  const strip=history.querySelector('.records');
  const photos=[...strip.querySelectorAll('.record-photo')];
  const caption=scene.querySelector('.night-caption');
  let layout;

  function measure(){
    if(history.hidden || !frame.offsetWidth)return;
    const w=frame.clientWidth,h=frame.clientHeight;
    // A mobile caption can be wider than its photo. Follow the centre
    // of the whole figure, with the photograph centred inside it.
    const centers=photos.map(({parentElement:figure})=>figure.offsetLeft+figure.offsetWidth/2);
    // The two street portraits share a final spread wherever they fit.
    const pairWidth=strip.offsetWidth-photos.at(-2).parentElement.offsetLeft;
    if(pairWidth<=w*.87){
      centers.splice(-2,2,(centers.at(-2)+centers.at(-1))/2);
    }
    const distance=centers.at(-1)-centers[0];
    const first=photos[0],anchor=archiveRecords[0].subject;
    const targetX=w/2+(anchor.x-.5)*first.offsetWidth;
    const targetY=strip.offsetTop+first.offsetTop+first.offsetHeight*anchor.y;
    layout={start:w/2-centers[0],distance,centers,lead:h*.81,hold:h*.14,
      dx:targetX-model.offsetLeft,dy:targetY-model.offsetTop,
      scale:first.offsetWidth*anchor.width/model.offsetWidth};
    scene.style.setProperty('--run',distance+'px');
  }

  function update(offset,still){
    if(!layout)measure();
    if(!layout)return;
    const {lead,hold,dx,dy,scale,start,distance,centers}=layout;
    const t=ramp(offset,0,lead);
    const move=still?0:ramp(t,.16,.62);
    const k=move*move*(3-2*move);
    model.style.transform=`translate(-50%,-50%) translate(${dx*k}px,${dy*k}px) scale(${1+(scale-1)*k})`;
    scene.style.setProperty('--museum-caption',1-ramp(t,.1,.45));
    scene.style.setProperty('--museum-light',1-ramp(t,.2,.8));
    scene.style.setProperty('--archive',1-ramp(t,.59,.86));
    caption.inert=t>.45;
    history.style.opacity=ramp(t,.63,.98);
    history.style.setProperty('--context',ramp(t,.81,1));
    let x=distance*ramp(offset,lead+hold,lead+hold+distance);
    if(still){
      // Honor reduced motion without concealing intermediate photos.
      const nearest=centers.reduce((a,b)=>Math.abs(b-centers[0]-x)<Math.abs(a-centers[0]-x)?b:a);
      x=nearest-centers[0];
    }
    history.style.setProperty('--unroll',ramp(x,0,Math.min(170,distance*.16)));
    history.style.setProperty('--tail',1-ramp(x,distance-180,distance));
    strip.style.transform=`translate3d(${start-x}px,0,0)`;
  }

  // A horizontal trackpad gesture traverses exactly the same timeline.
  frame.addEventListener('wheel',event=>{
    if(!layout || history.hidden || event.ctrlKey || !event.cancelable)return;
    if(Math.abs(event.deltaX)<=Math.abs(event.deltaY))return;
    const {lead,hold,distance}=layout;
    const pos=-scene.getBoundingClientRect().top;
    if(pos<lead || pos>lead+hold+distance+frame.offsetHeight*.26)return;
    const unit=event.deltaMode===1?16:event.deltaMode===2?frame.clientWidth:1;
    event.preventDefault();
    window.scrollBy({top:event.deltaX*unit,behavior:'instant'});
  },{passive:false});

  const resize=new ResizeObserver(()=>{
    if(history.hidden)return;
    measure();
    const bounds=scene.getBoundingClientRect();
    if(bounds.top<innerHeight && bounds.bottom>=0)
      update(-bounds.top,matchMedia('(prefers-reduced-motion: reduce)').matches);
  });
  resize.observe(frame);
  resize.observe(strip);
  function open(){
    history.hidden=false;
    // Horizontal neighbours may stay outside native lazy-loading distance.
    // Start them together on alighting, before the two intervening scenes.
    for(const img of strip.querySelectorAll('img[data-src]')){
      img.src=img.dataset.src;
      img.removeAttribute('data-src');
    }
    measure();
    update(0,false);
  }
  // Only the horizontal part scales with the width of the phone. Keep
  // the dissolve and final hold in units of the frame's height.
  function bookmark(offset){
    const {lead,hold,distance}=layout;
    const film=offset-lead-hold;
    if(film<=0)return {lead:offset/(lead+hold)};
    if(film>=distance)return {tail:(film-distance)/frame.clientHeight};
    return {film:film/distance};
  }
  function restore(position){
    measure();
    const {lead,hold,distance}=layout;
    if(position.lead!=null)return position.lead*(lead+hold);
    if(position.tail!=null)return lead+hold+distance+position.tail*frame.clientHeight;
    return lead+hold+distance*position.film;
  }
  return {open,update,bookmark,restore};
}
