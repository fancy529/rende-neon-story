import {atlas} from './content.js';
import {historicalSection,createArchive} from './history.js';
import {streetMount} from './street-mount.js';
import {clamp,ramp} from './state.js';

function landmark(){
  return '<div class="landmark" aria-label="森美餐厅牛形招牌数字复原" role="img"></div>';
}

function balcony(ride=false,missing=false){
  return `<div class="balcony${ride?' route-view':''}">
    <img src="./assets/backgrounds/garden.webp" alt="西营盘街边，阳台的绿叶垂向街道，下方是一座车站" loading="lazy">
    <span class="stop-disc" aria-hidden="true"></span>
    ${missing?'':landmark()}
  </div>`;
}

function busWindow(later){
  return `<div class="bus-shell">
    <div class="bus-window">
      <div class="passing-blocks">${balcony(true,later)}</div>
      <div class="window-glint"></div>
    </div>
    <div class="grab-pole" aria-hidden="true"></div>
    <div class="hanging-loop" aria-hidden="true"><img src="./assets/ui/carriage-handle.svg" alt="" width="144" height="148"></div>
  </div>`;
}

export function nightScenes(){
  return `<section id="lighting" class="scene night-plate">
    <div class="night-frame">
      ${streetMount()}
      <div class="night-caption">
        <small>第三幕　／　香港 · 皇后大道西</small>
        <h2 tabindex="-1">今晚，认得它了。</h2>
        <p id="lighting-status" aria-live="polite"></p>
        <button type="button" id="street-power"><span>点亮森美餐厅</span></button>
      </div>
    </div>
  </section>
  <section id="city" class="scene night-plate">
    <div class="night-frame">
      <div class="avenue"></div>
      <div class="night-caption"><small>第四幕　／　1970—1980年代 · 香港</small>
        <h2>每一家店，都想被看见。</h2>
        <div class="city-words"><p>酒楼、商店、戏院、旅馆……</p><p>越来越多的名字亮在夜晚的街头。</p><p>一家家的灯光，组成了一座城市独特的风景。</p></div>
        <div class="street-archives" aria-label="打开各区招牌档案">${atlas.map((entry,i)=>`<button type="button" data-dialog="atlas-${i}">${entry.name}</button>`).join('')}</div>
      </div>
    </div>
  </section>
  <section id="epilogue" class="scene">
    <article class="memory" id="neighbours">
      <div class="night-frame">${balcony()}
        <div class="night-caption">
          <small>终幕　／　再次相遇　·　口述情境演绎</small>
          <h2>一头住在街上的牛</h2>
          <p>街坊家的盆栽，偶然成了这头牛的青草。<br>它就这样，在街上陪伴了人们几十年。</p>
        </div>
      </div>
    </article>
    <article class="memory ride" id="ride-home">
      <div class="night-frame">${busWindow(false)}
        <div class="night-caption">
          <h2>看见它，就知道快到了</h2>
          <p>对于住在这里的人来说，<span>看见这头牛，就知道离家不远了。</span></p>
          <button id="alight" type="button" disabled>准备下车</button>
        </div>
      </div>
    </article>
    <article class="memory" id="removed" hidden>
      <div class="night-frame">${balcony()}
        <div class="night-caption">
          <h2 tabindex="-1">2015年，那头牛不见了</h2>
          <p>2015年，出于安全方面的考虑，森美餐厅的霓虹招牌被拆除了。</p>
        </div>
      </div>
    </article>
    <article class="memory ride" id="missed" hidden>
      <div class="night-frame">${busWindow(true)}
        <div class="night-caption"><h2>这一次，坐过站了</h2>
          <p><span>有些在这里住了几十年的街坊，</span>竟然坐过了站。</p>
        </div>
      </div>
    </article>
    <article class="memory" id="ending" hidden>
      <div class="night-frame">
        <div class="museum-object">${landmark()}</div>
        <div class="night-caption">
          <small>森美餐厅霓虹招牌　·　数字复原</small>
          <h2>再次相遇</h2>
          <p>如今，这头牛被香港M+博物馆收藏。它离开了街道，却没有离开这座城市的记忆。</p>
          <aside>街景与乘车画面依据叶凤仪口述进行情境演绎，非历史影像。</aside>
        </div>
        ${historicalSection()}
      </div>
    </article>
    <article id="finale" class="memory" hidden>
      <div class="night-frame">
        <div class="last-words" inert>
          <p>最初，它只是想让人认出一家店。</p>
          <p>后来，它成了人们认得回家路的方式。</p>
          <h2>认得</h2>
          <a href="#prologue">重回霓虹街道 ↑</a>
        </div>
      </div>
    </article>
  </section>`;
}

export function memorySequence(audio){
  const scenes=Array.from(document.querySelectorAll('.memory'));
  const button=document.getElementById('alight');
  const footer=document.querySelector('.site-footer');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const archive=createArchive(document.getElementById('ending'));
  function unlock(){
    for(const scene of scenes.slice(2)) scene.hidden=false;
    archive.open();
    footer.hidden=false;
  }
  button.addEventListener('click',()=>{
    unlock();
    audio.cue('bell');
    const removal=scenes[2];
    history.replaceState(null,'','#removed');
    removal.querySelector('h2').focus({preventScroll:true});
    removal.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
  });

  // Rotating a phone changes the height of all the preceding chapters.
  // Restore the shot before the main scroll handler reads the page offset.
  const landscape=matchMedia('(orientation:landscape)');
  const frames=[...document.querySelectorAll('.night-plate'),...scenes];
  const travel=scene=>Math.max(1,scene.offsetHeight-scene.firstElementChild.offsetHeight);
  let saved;
  function trackNightFrame(){
    if(!navigator.maxTouchPoints || frames[0].hidden){saved=null;return;}
    if(saved && saved.wide!==landscape.matches && !saved.scene.hidden){
      const {scene,progress,photo}=saved;
      const offset=photo?archive.restore(photo):travel(scene)*progress;
      window.scrollBy({top:scene.getBoundingClientRect().top+offset,behavior:'instant'});
    }
    saved=null;
    for(const scene of frames){
      if(scene.hidden)continue;
      const {top,bottom}=scene.getBoundingClientRect();
      if(top>1 || bottom<innerHeight-1)continue;
      saved={scene,progress:clamp(-top/travel(scene)),wide:landscape.matches};
      if(scene.id==='ending')saved.photo=archive.bookmark(-top);
      break;
    }
  }

  function updateMemory(){
    let ride=null;
    const height=window.innerHeight;
    for(const scene of scenes){
      if(scene.hidden)continue;
      const bounds=scene.getBoundingClientRect();
      if(bounds.top>height || bounds.bottom<0)continue;
      const t=clamp(-bounds.top/Math.max(1,bounds.height-scene.firstElementChild.offsetHeight));
      const value=(key,v)=>scene.style.setProperty('--'+key,v.toFixed(4));
      if(scene.classList.contains('ride')){
        const later=scene.id==='missed';
        // Same roadside positions on both trips. Only the second goes past the stop.
        const distance=later?ramp(t,.02,.8):ramp(t,.02,.84)*.51;
        if(bounds.top<=height*.5 && bounds.bottom>height*.5)ride={distance,later};
        value('ride',reduced.matches?(distance<.35?0:distance>.74?1:.51):distance);
        // Small pendulum movement while passing the station, still at either end.
        const travel=later?distance:distance/.51;
        value('sway',reduced.matches?0:3.7*Math.sin(Math.PI*travel)*Math.sin(21*distance));
        if(!later)button.disabled=distance<.39;
        else {
          value('memory-copy',ramp(t,.8,.92));
          scene.querySelector('.night-caption').inert=t<.8;
        }
      }else if(scene.id==='removed'){
        value('landmark',1-ramp(t,.05,.62));
        value('memory-copy',ramp(t,.48,.76));
      }else if(scene.id==='ending'){
        archive.update(-bounds.top,reduced.matches);
      }else if(scene.id==='finale'){
        value('first-line',ramp(-bounds.top/height,-.32,.30));
        value('second-line',ramp(t,.26,.49));
        value('title',ramp(t,.51,.77));
        scene.querySelector('.last-words').inert=t<.62;
      }
    }
    audio.setBus(ride);
  }
  return {updateMemory,trackNightFrame};
}
