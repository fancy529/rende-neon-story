import {cowOutline,cowDetails} from './prologue-art.js';
import {link,notes} from './content.js';

export function firstAct() {
  return `<section class="wish" id="origin" aria-label="第一幕 森美餐厅">
    <div class="wish-window">
      <div class="form-atmosphere" aria-hidden="true"></div>
      <div class="form-scatter" aria-hidden="true"></div>
      <div class="form-place">第一幕　／　一张草图</div>
      <svg class="form-field" viewBox="0 -30 1000 945" aria-label="森美餐厅牛形轮廓的数字设计研究">
        <defs>
          <linearGradient id="form-spectrum" x1="0" y1=".7" x2="1" y2=".3" gradientUnits="objectBoundingBox">
            <stop stop-color="#ef9fd6"/><stop offset=".24" stop-color="#ab89fc"/><stop offset=".44" stop-color="#9af9cb"/><stop offset=".71" stop-color="#fff4a5"/><stop offset=".88" stop-color="#f4bd89"/><stop offset="1" stop-color="#fb9bc8"/>
          </linearGradient>
          <filter id="form-diffuse" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>
          <path id="form-line" d="${cowOutline}" pathLength="1"/>
          <path id="form-detail" d="${cowDetails}"/>
        </defs>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path class="form-old"/><path class="form-trail"/>
          <g stroke="url(#form-spectrum)">
            <use href="#form-line" class="form-halo"/><use href="#form-line" class="form-dash"/>
            <use href="#form-line" class="form-tube"/><use href="#form-line" class="form-core"/>
            <use href="#form-detail" class="form-detail"/>
          </g>
        </g>
        <g class="form-handle" role="slider" aria-label="牛腿长度，上下拖动或使用方向键" aria-valuemin="0" aria-valuemax="100" aria-orientation="vertical" tabindex="-1">
          <circle r="44" fill="transparent"/><circle r="17" fill="#10191c" stroke="#a0eaca" stroke-width="2"/>
          <path d="m-5 -4 5-5 5 5m-10 8 5 5 5-5" fill="none" stroke="#fff4b2" stroke-width="2"/>
        </g>
      </svg>
      <div class="form-story"><h2 aria-live="polite">但这头牛的模样，还需要一点修改。</h2>
        <p class="form-narration" hidden></p>
        <div class="form-end form-observe"><a href="#wish-observe">看看哪里需要调整</a></div>
        <div class="form-tools" hidden><span>上下拖动牛蹄上的光点</span><button data-reset>恢复原形</button><button data-finish>完成调整 ↗</button></div>
        <div class="form-end form-complete" hidden><details name="form-notes"><summary>工匠手札01｜${notes.design[1]}</summary><aside><p>${notes.design[2]}</p><p>${notes.design[3]}</p></aside></details><details name="form-notes"><summary>查看历史资料</summary><aside><strong>森美餐厅　约 1978 年</strong><p>叶联以安格斯牛为原型设计招牌。M+ 访谈记载，制作师傅担心远看难以辨认，叶联于是加长了牛腿。</p><p>本页可变轮廓为当代数字复原。真实招牌及口述记录见下列馆藏资料。</p>${link('object','M+ 馆藏 ↗')}　${link('removal','设计访谈 ↗')}　${link('audio','家人口述 ↗')}</aside></details><a href="#workshop" class="form-next">进入霓虹工坊 →</a></div>
      </div>
    </div>
  </section>`;
}
