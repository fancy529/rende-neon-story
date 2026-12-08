import { firstAct } from './first-act.js';
import { atlas, chapters, link, notes, sources } from './content.js';
import { bull, icon, street } from './art.js';
import { passingSigns, sammysPrologueMark } from './prologue-art.js';

const chapterMark = (code, title) => `<div class="eyebrow"><i></i>${code}<span></span>${title}</div>`;
const cowMount = '<span class="mount-arm" aria-hidden="true"></span>';
const mount = (inside, cls = '') => `<div class="street-cow ${cls}">${cowMount}${inside}</div>`;
const cowDescription = '白色牛形轮廓、绿色英文和橙红色中文组成的森美餐厅招牌示意';

export function shell() {
  return `
    <a class="skip-link" href="#origin">跳至第一幕</a>
    <header class="masthead">
      <a href="#prologue" class="mast-brand"><span>认得</span><small>一块霓虹招牌的诞生与城市记忆</small></a>
      <div class="mast-actions"><button id="sound" type="button" aria-pressed="false">${icon('mute')}<span>声音关闭</span></button><button data-dialog="chapters" type="button">${icon('list')}<span>章节</span></button></div>
      <div class="reading-progress" aria-hidden="true"></div>
    </header>
    <nav class="side-nav" aria-label="叙事章节">${chapters.map(([id, label, title], index) => `<a href="#${id}" aria-label="${label}：${title}" ${index === 0 ? 'aria-current="location"' : ''}><span>${label} / ${title}</span><i></i></a>`).join('')}</nav>
    <main>
      ${introScene()}
      ${firstAct()}
      <div id="own-shop"></div>
      <section id="workshop" class="scene"></section>
      ${lightingScene()}
      ${cityScene()}
      ${epilogueScene()}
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
        ${next ? `<a class="lp-start" href="#${next[0]}">${['进入故事','寻找牛形招牌','一张草图'][index]} ${icon('down')}</a>` : ''}
        <nav class="lp-reels" aria-label="序幕分镜">${prologueShots.map(([id, name], item) => `<a href="#${id}" aria-label="${item+1}：${name}" ${item === index ? 'aria-current="step"' : ''}>${String(item+1).padStart(2,'0')}</a>`).join('')}</nav>
      </div>
  `;
}

export function introScene() {
  const frames = [
    `<div class="lp-illustration"><img src="./assets/backgrounds/prologue-harbour.png" fetchpriority="high" alt="隔海望向维港，夜空下的楼群映出金黄和粉紫色倒影"></div><div class="lp-cover"><div class="lp-date">一块霓虹招牌的诞生与城市记忆</div><h1>认得</h1><p>从认出一家店，到认得回家的路。</p></div>`,
    `<div class="lp-illustration"><img src="./assets/backgrounds/prologue-night-street.png" alt="视角进入香港街头，金玫瑰和瑞興招牌悬在车流上方"><div class="lp-passing" aria-hidden="true">${passingSigns()}</div></div><div class="lp-caption lp-caption-street"><span>1980年代 · 中国香港</span><h2>满街霓虹，你认得哪一块？</h2><p>夜幕降临，街道上的招牌接连亮起。<br>在数不清的灯光里，有一头特别的牛。</p></div>`,
    `<div class="lp-object-field" aria-hidden="true"></div><div class="lp-sammy" role="img" aria-label="${cowDescription}">${sammysPrologueMark()}</div><div class="lp-object-index" aria-hidden="true"><span>西營盤</span><b>1978<sup>約</sup></b><small>QUEEN'S ROAD WEST</small></div><div class="lp-caption lp-caption-cow"><h2>每一块招牌，都有它诞生的故事。</h2></div>`,
    `<div class="lp-paper" aria-hidden="true"><img class="lp-desk-art" src="./assets/backgrounds/prologue-drafting-table.jpg" alt=""><div class="lp-measure"></div></div><div class="lp-sammy" role="img" aria-label="森美招牌的轮廓研究图">${sammysPrologueMark(true)}</div><div class="lp-caption lp-caption-paper"><span>约1978年 · 香港西营盘 · 森美餐厅</span><h2>让人一眼认出</h2><p>森美餐厅老板叶联画下一头安格斯牛，<br>希望路人一眼就知道，这里是一家供应牛扒的餐厅。</p></div>`,
  ];
  const shots = prologueShots.map(([id, name, english], index) => `<section class="lp-shot lp-shot-${index+1}" ${index ? `id="${id}"` : ''} aria-label="${name}">
      <div class="lp-folio"><span>${index===0 ? name : (index===3 ? '第一幕' : '序幕')+' / '+name}</span><span>${english}</span></div>
      ${frames[index]}${shotFooter(index)}
    </section>`);
  return `<section id="prologue" class="scene intro light-prologue" aria-label="序幕">
    <div class="lp-approach"><div class="lp-camera-pin"><img hidden class="lp-sign-atlas" src="./assets/street-signs/street-atlas.png" alt=""><img hidden class="lp-quay-source" src="./assets/backgrounds/prologue-quay.jpg" alt="">${shots.join('')}</div></div>
  </section>`;
}

function lightingScene() {
  return `
    <section id="lighting" class="scene pinned lighting">
      <div class="pin cinematic">
        ${street('lighting-street')}
        <div class="install-paper" aria-hidden="true"></div>
        <div class="install-rig" aria-hidden="true"><i></i><i></i></div>
        <div class="lighting-halo"></div>
        ${mount(`<div class="install-sign" role="img" aria-label="${cowDescription}">${bull()}</div>`, 'install-cow')}
        <div class="cinematic-copy">
          ${chapterMark('第三幕', '一块招牌亮起来了')}
          <h2>今晚，认得它了。</h2>
          <p id="lighting-status" aria-live="polite">一头牛，终于从设计稿走进街道。白色的牛形轮廓、绿色的英文和橙红色的中文，在夜色中亮起。</p>
          <button id="street-power" class="primary power-button" type="button" aria-pressed="false">${icon('power')}<span>点亮森美餐厅</span></button>
        </div>
        <div class="cinematic-label"><span>香港 · 皇后大道西</span><span>地理依据：门牌地址 / 建筑与安装为情境复原</span></div>
      </div>
    </section>`;
}

function cityScene() {
  return `
    <section id="city" class="scene pinned city">
      <div class="pin cinematic city-pin">
        ${street('city-street')}
        <div class="city-neon" aria-hidden="true"><span>夜</span><span>餐 廳</span><span>旅<br>館</span><span>戲院</span><span>百<br>貨</span></div>
        <div class="city-panels" aria-label="各区独立招牌档案">${atlas.map((record, index) => `<button class="atlas-card atlas-${record.color}" type="button" data-dialog="atlas-${index}"><span class="atlas-name">${record.name}</span><span class="atlas-kind">${record.kind} · ${record.date}</span><span class="atlas-location">${record.place}</span></button>`).join('')}</div>
        <div class="city-copy">
          ${chapterMark('第四幕', '一座城市的霓虹')}
          <h2>每一家店，<br>都想被看见。</h2>
          <div class="city-words"><p>酒楼、商店、戏院、旅馆……</p><p>越来越多的名字亮在夜晚的街头。</p><p>一家家的灯光，组成了一座城市独特的风景。</p></div>
        </div>
        <div class="cinematic-label"><span>1970—1980年代 · 香港商业街景</span><span>继续滚动，探索霓虹街道</span></div>
      </div>
    </section>`;
}

function epilogueScene() {
  return `
    <section id="epilogue" class="scene epilogue">
      <div class="epilogue-intro">
        <div>${chapterMark('第四幕', '再次相遇')}<h2>这一次，你还认得它吗？</h2><p>看过它的设计，参与过它的制作。<br>现在，回到街道，再找一次那头牛。</p></div>
        <div class="search-actions"><button id="hint" class="text-button" aria-pressed="false" type="button">给我一点提示</button><button id="skip-search" class="text-button" type="button">看看它后来的故事</button></div>
      </div>
      <div class="search-frame">
        ${street('search-street')}
        <div class="missing-sign" aria-hidden="true">${bull({mode:'glass',part:'cow'})}<span>2015 / 招牌移除</span></div>
        ${mount(`<button id="find-cow" type="button" aria-label="找到森美餐厅的招牌">${bull()}</button>`, 'search-cow')}
        <span class="search-pin">${icon('pin')} 皇后大道西 204–206 号</span>
        <span class="frame-note">找到森美餐厅的招牌</span>
      </div>
      <div id="ending" class="ending" hidden>
        <aside class="ending-plate" aria-hidden="true"><div class="closing-tube">${bull({mode:'glass',part:'cow'})}</div><span>从街头到馆藏 / 2015</span></aside>
        <div class="ending-copy"><p id="found-feedback" hidden>你认出了它。<br>可对于住在这里的人来说，这头牛还有另一段故事。</p><span class="technical-label">2015年 · 香港</span><h3>那头牛，不见了。</h3>
          <p>2015年，森美餐厅的牛形霓虹招牌被拆卸。</p>
          <p>有街坊早已习惯靠它辨认下车的位置。招牌不见后，甚至有人坐过了站。</p>
          <p class="source-line">森美餐厅霓虹招牌现由香港M+博物馆收藏。<br>故事依据M+馆藏及店主家属口述资料。<br>${link('audio')} · ${link('removal', '2015 年拆卸记录')} · ${link('conservation', '修复与保存')}</p>
          <blockquote>最初，它只是想让人找到一家餐厅。<br>后来，它也帮助人们找到了回家的路。</blockquote>
          <p class="last-line">原来，一块招牌能留下的，不只有光。</p>
          <a class="primary" href="#prologue">重回霓虹街道</a>
        </div>
      </div>
    </section>`;
}

export function dialogMarkup(key) {
  if (key === 'chapters') return `<span class="technical-label">STORY INDEX</span><h2 id="dialog-title">章节</h2><ol class="chapter-list">${chapters.map(([id, label, title], index) => `<li><a href="#${id}"><b>${String(index + 1).padStart(2, '0')}</b><span>${label} · ${title}</span></a></li>${id === 'origin' ? '<li class="chapter-sub"><a href="#own-shop"><b>02B</b><span>互动插页 · 我的店，我的招牌</span></a></li>' : ''}`).join('')}</ol>`;
  if (key === 'sources') return `<span class="technical-label">SOURCES & CREDITS</span><h2 id="dialog-title">资料与版权</h2><p>历史信息以馆藏、导赏和档案为据。M+ 馆藏招牌：森美餐厅捐赠，2013，© 森美餐厅有限公司。本站并未转载馆藏照片或音频。</p><p>街景、人物、纸样、灯管和招牌均为矢量创作或教学示意。原始草图、精确店面和实际街声未使用。「我的小店」为虚构互动，不是实际客流或营业额预测。工坊为交互解释，不是实作指南。</p><ul class="source-list">${Object.keys(sources).map(source => `<li>${link(source)}</li>`).join('')}</ul>`;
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
