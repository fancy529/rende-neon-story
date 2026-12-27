import {archiveCredits,archiveSources} from './history.js';
import {workshopDemo} from './workshop-demo.js';
import { firstAct } from './first-act.js';
import { atlas, chapters, link, notes, sources } from './content.js';
import { nightScenes } from './afterglow.js';
import { bull, icon } from './art.js';
import { passingSigns, sammysPrologueMark } from './prologue-art.js';
const cowDescription = "白色牛形轮廓、绿色英文和橙红色中文组成的森美餐厅招牌示意";


export function shell() {
  return `
    <a class="skip-link" href="#origin">跳至第一幕</a>
    <header class="masthead">
      <a href="#prologue" class="mast-brand"><span>认得</span><small>一块霓虹招牌的诞生与城市记忆</small></a>
      <div class="mast-actions"><div class="sound-switch"><button id="sound" title="开关《Hong Kong》、场景音效和触感" type="button" aria-pressed="false">${icon('mute')}<span>声音关闭</span></button>
        <button id="track-menu" type="button" aria-label="歌曲播放控制" aria-controls="music-dock" aria-expanded="false" hidden>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" d="m5 8 5 5 5-5"/></svg>
        </button></div><button data-dialog="chapters" type="button">${icon('list')}<span>章节</span></button></div>
      <div class="reading-progress" aria-hidden="true"></div>
    </header>
    <aside id="music-dock" class="music-dock" hidden aria-label="歌曲播放控制">
      <div><span lang="en">Hong Kong · The Weeknd</span><button type="button" class="music-stop">只留音效</button></div>
      <audio id="song" preload="none" controls loop aria-label="Hong Kong"></audio>
      <p class="song-status" role="status" hidden></p>
    </aside>
    <nav class="side-nav" aria-label="叙事章节">${chapters.map(([id, label, title], index) => `<a href="#${id}" aria-label="${label}：${title}" ${index === 0 ? 'aria-current="location"' : ''}><span>${label} / ${title}</span><i></i></a>`).join('')}</nav>
    <main>
      ${introScene()}
      ${firstAct()}
      <section id="workshop" class="scene"></section>
      ${nightScenes()}
    </main>
    <footer class="site-footer"><a class="mast-brand" href="#prologue"><span>认得</span></a><span>四川美术学院 · 视觉传达<br>《线形叙事》课程作品</span><button class="text-button" type="button" data-dialog="sources">资料与版权</button></footer>
    <dialog id="story-dialog" aria-labelledby="dialog-title"><div class="dialog-inner"><button id="dialog-close" class="icon-button" type="button" aria-label="关闭">${icon('close')}</button><div id="dialog-content"></div></div></dialog>
  `;
}

const prologueShots = [
  ['prologue','封面',''],
  ['first-beat','满街霓虹','STREET LEVEL'],
  ['sammy-beat','看见森美','SAMMY’S KITCHEN'],
  ['drawing-beat','一张草图','THE OUTLINE'],
];


function shotFooter(index) {
  const next = prologueShots[index+1];
  return `
      <div class="lp-footer">
        ${index===2 ? '<span class="lp-credit">'+link('object','M+ 馆藏 2015.304')+'</span>' : ''}
        ${index===0 ? `<button type="button" class="lp-start lp-scroll-cue" aria-label="进入故事" aria-describedby="lp-scroll-hint">
          进入故事 ${icon('down')}<span id="lp-scroll-hint">向下滑动继续</span>
        </button>` : next ? `<a class="lp-start" href="#${next[0]}">${index===1?'寻找牛形招牌':'一张草图'} ${icon('down')}</a>` : ''}
        <nav class="lp-reels" aria-label="序幕分镜">${prologueShots.map(([id, name], item) => `<a href="#${id}" aria-label="${item+1}：${name}" ${item === index ? 'aria-current="step"' : ''}>${String(item+1).padStart(2,'0')}</a>`).join('')}</nav>
      </div>
  `;
}

export function introScene() {
  const frames = [
    `<div class="lp-illustration"><img src="./assets/backgrounds/prologue-harbour.png" fetchpriority="high" alt="隔海望向维港，夜空下的楼群映出金黄和粉紫色倒影"></div><div class="lp-cover"><div class="lp-date">一块霓虹招牌的诞生与城市记忆</div><h1>认得</h1></div>`,
    `<div class="lp-illustration"><img src="./assets/backgrounds/prologue-night-street.png" alt="视角进入香港街头，金玫瑰和瑞興招牌悬在车流上方"><div class="lp-passing" aria-hidden="true">${passingSigns()}</div></div><div class="lp-caption lp-caption-street"><span>1980年代 · 中国香港</span><h2>满街霓虹，你认得哪一块？</h2><p>夜幕降临，街道上的招牌接连亮起。<br>在数不清的灯光里，有一头特别的牛。</p></div>`,
    `<div class="lp-object-field" aria-hidden="true"></div><div class="lp-sammy" role="img" aria-label="${cowDescription}">${sammysPrologueMark()}</div><div class="lp-object-index" aria-hidden="true"><span>西營盤</span><b>1978<sup>約</sup></b><small>QUEEN'S ROAD WEST</small></div><div class="lp-caption lp-caption-cow"><h2>每一块招牌，都有它诞生的故事。</h2></div>`,
    `<div class="lp-paper" aria-hidden="true"></div><div class="lp-sammy" role="img" aria-label="森美招牌的轮廓研究图">${sammysPrologueMark(true)}</div><div class="lp-caption lp-caption-paper"><span>约1978年 · 香港西营盘 · 森美餐厅</span><h2>让人一眼认出</h2><p>森美餐厅老板叶联画下一头安格斯牛，<br>希望路人一眼就知道，这里是一家供应牛扒的餐厅。</p></div>`,
  ];
  const shots = prologueShots.map(([id, name, english], index) => `<section class="lp-shot lp-shot-${index+1}" ${index ? `id="${id}"` : ''} aria-label="${name}">
      <div class="lp-folio"><span>${index===0 ? name : (index===3 ? '第一幕' : '序幕')+' / '+name}</span><span>${english}</span></div>
      ${frames[index]}${shotFooter(index)}
    </section>`);
  return `<section id="prologue" class="scene intro light-prologue" aria-label="序幕">
    <div class="lp-approach"><div class="lp-camera-pin"><img hidden class="lp-sign-atlas" src="./assets/street-signs/street-atlas.png" alt=""><img hidden class="lp-quay-source" src="./assets/backgrounds/prologue-quay.jpg" alt="">${shots.join('')}</div></div>
  </section>`;
}

export function dialogMarkup(key) {
  if(/^demo-[0-5]$/.test(key))return workshopDemo(Number(key.at(-1)));
  if (key === 'chapters') return `<span class="technical-label">STORY INDEX</span><h2 id="dialog-title">章节</h2><ol class="chapter-list">${chapters.map(([id, label, title], index) => `<li><a href="#${id}"><b>${String(index + 1).padStart(2, '0')}</b><span>${label} · ${title}</span></a></li>`).join('')}</ol>`;
  if (key === 'sources') return `<span class="technical-label">SOURCES & CREDITS</span><h2 id="dialog-title">资料与版权</h2><p>历史信息以馆藏、导赏和档案为据。M+ 馆藏招牌：森美餐厅捐赠，2013，© 森美餐厅有限公司。</p><p>街景与车窗画面为依据口述绘制的情境插画，牛形为数字复原。纸样和灯管工序为互动示意。</p>${archiveCredits()}<p>音乐选自 The Weeknd《<a href="https://music.apple.com/cn/album/6829122413?i=6829122414" target="_blank" rel="noopener noreferrer">Hong Kong</a>》。本页播放录屏节选，时长约 3 分 31 秒。描线声剪自 Vrymaa 的铅笔实录《<a href="https://freesound.org/people/Vrymaa/sounds/753216/" target="_blank" rel="noopener noreferrer">Draw &amp; Trace - Pencil</a>》（CC0）。其余工坊与车窗音效由网页合成。</p><ul class="source-list">${Object.keys(sources).filter(source=>!archiveSources.includes(source)).map(source => `<li>${link(source)}</li>`).join('')}</ul>`;
  if (key.startsWith('atlas-')) {
    const record = atlas[Number(key.split('-')[1])];
    return `<span class="technical-label">城市分镜 / ${record.kind}</span><h2 id="dialog-title">${record.name}</h2><p>${record.place} · ${record.date}</p><p>这块招牌来自独立档案，不是把不同街区的实物拼成同一条街。分镜中的字形为编辑式示意。</p><p>${link(record.source)}</p>`;
  }
  const [label, title, body, caption, source] = notes[key];
  const art = key === 'design' ? `<div class="note-compare">${bull({legs:88,mode:'ink',part:'cow'})}${bull({legs:36,mode:'ink',part:'cow'})}</div>`
    : key === 'bend' ? '<div class="note-bend"><svg viewBox="0 0 400 120" aria-hidden="true"><path d="M30 32h136q44 0 44 44v26M30 47h136q29 0 29 29v26" fill="none" stroke="currentColor" stroke-width="2"/><path d="M96 73h67l17-17" fill="none" stroke="#a63722" stroke-dasharray="5 5"/><circle cx="314" cy="65" r="30" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="314" cy="65" rx="22" ry="14" fill="none" stroke="#a63722" stroke-width="2" stroke-dasharray="4 4"/></svg><span>内压辅助 / 管壁截面示意</span></div>'
    : `<div class="note-layers">${['设计', '玻璃', '金属', '电气', '安装'].map((part, index) => `<span style="--layer:${index}">${part}</span>`).join('')}</div>`;
  return `<span class="technical-label">${label} / CRAFT NOTES</span><h2 id="dialog-title">${title}</h2>${art}<p>${body}</p><p class="note-caption">${caption}</p><p>${link(source)}</p>`;
}
