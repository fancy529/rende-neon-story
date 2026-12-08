import { icon } from './art.js';
import { save, state } from './state.js';

const types = {
  sweet: ['糖水铺', '晚安糖水', '<path d="M5 13h22c-.8 7-5 12-11 12S5.8 20 5 13Zm5-4L24 5M12 27h8"/>'],
  tailor: ['裁缝店', '针脚裁缝', '<path d="m13 18 13-13m-9 14L6 7m7 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm14 2a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/>'],
  books: ['书店', '转角书店', '<path d="M16 9v16m0-16C11 5 7 6 4 7v16c4-2 8-2 12 2 4-4 8-4 12-2V7c-3-1-7-2-12 2Z"/>'],
};
const part = (key, label, options) => `<fieldset><legend>${label}</legend><div class="shop-options">${options.map(([value, title]) => `<button type="button" data-shop-field="${key}" data-value="${value}" aria-pressed="false">${key === 'color' ? `<i class="swatch swatch-${value}"></i>` : ''}${title}</button>`).join('')}</div></fieldset>`;

export class ShopScene {
  constructor(section, audio) {
    this.section = section;
    this.audio = audio;
    section.className = 'shop-interlude';
    section.innerHTML = `
      <div class="shop-head"><div><div class="eyebrow"><i></i>第一幕 / 互动插页<span></span>YOUR OWN SIGN</div><h2>如果你是店老板？</h2></div><p>你也有一家开在街角的小店。天黑了，怎样让路过的人知道你在卖什么？</p></div>
      <div class="shop-grid">
        <div class="shop-stage">
          <span class="shop-stamp">STREET TEST / 创作模拟</span>
          <div class="shop-facade" aria-hidden="true"><div class="shop-window"></div><div class="shop-window right"></div><div class="shop-beam"></div><div class="shop-blind"></div><div class="shop-door"><b></b><b></b><b></b></div></div>
          <div class="shop-sign" role="img" aria-label="自制招牌预览"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg><strong id="shop-sign-name"></strong><span id="shop-sign-kind"></span></div>
          <div class="shop-street-reflection" aria-hidden="true"></div>
          <div class="shop-crowd" aria-hidden="true"><img class="shop-walkby" src="./assets/characters/street-figures.svg" alt=""><img class="shop-customers" src="./assets/characters/street-figures.svg" alt=""></div>
          <div class="shop-story" aria-hidden="true"><span>看见</span><i>—</i><span>认出</span><i>—</i><span>进店</span></div>
        </div>
        <div class="shop-controls">
          <label for="shop-name">你的店叫什么？</label><input id="shop-name" type="text" maxlength="10" autocomplete="off">
          ${part('kind', '店铺类型', Object.entries(types).map(([key, [label]]) => [key, label]))}
          ${part('shape', '招牌形状', [['round','圆角'],['square','方牌'],['capsule','胶囊']])}
          ${part('color', '灯管颜色', [['acid','荧光绿'],['rose','玫红'],['blue','钴蓝']])}
          <button class="primary power-button" id="shop-power" type="button" aria-pressed="false">${icon('power')}<span>点亮我的招牌</span></button>
          <p id="shop-result" class="shop-result" aria-live="polite"></p>
          <small>虚构小店 · 客流反馈为叙事模拟，不代表实际经营数据。</small>
        </div>
      </div>
      <div class="shop-outro"><p>被看见，是客人走进店里的第一步。<br><strong>那一笔发光的字，是怎么做出来的？</strong></p><a class="text-button" href="#workshop">去看看灯管怎样做</a></div>`;
    this.stage = section.querySelector('.shop-stage');
    this.sign = section.querySelector('.shop-sign');
    this.name = section.querySelector('#shop-name');
    this.result = section.querySelector('#shop-result');
    this.power = section.querySelector('#shop-power');
    this.name.value = state.shop.name;
    this.name.addEventListener('input', () => {
      state.shop.name = this.name.value;
      this.render();
      save();
    });
    section.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button?.dataset.shopField) {
        state.shop[button.dataset.shopField] = button.dataset.value;
        this.render();
        save();
      }
      if (button === this.power) {
        state.shop.lit = !state.shop.lit;
        this.render();
        this.audio.cue('power');
        save();
      }
    });
    this.render();
  }

  render() {
    const { name, kind, color, shape, lit } = state.shop;
    const [label, defaultName, symbol] = types[kind];
    const signName = name.trim() || defaultName;
    this.name.placeholder = defaultName;
    this.sign.querySelector('svg').innerHTML = symbol;
    this.sign.querySelector('#shop-sign-name').textContent = signName;
    this.sign.querySelector('#shop-sign-kind').textContent = label;
    this.sign.setAttribute('aria-label', `${signName} · ${label} · ${lit ? '已点亮' : '尚未点亮'}`);
    this.stage.dataset.color = color;
    this.stage.dataset.shape = shape;
    this.stage.classList.toggle('shop-lit', lit);
    this.power.setAttribute('aria-pressed', String(lit));
    this.power.querySelector('span').textContent = lit ? '熄灯，对比一下' : '点亮我的招牌';
    this.result.textContent = lit ? `「${signName}」被看见了。有人读懂了你的招牌，停下脚步，走进店里。小店比刚才热闹了。` : '店开着，牌子没亮。大多数路人没认出是什么店，就走过去了。';
    this.section.querySelectorAll('[data-shop-field]').forEach(button => button.setAttribute('aria-pressed', String(state.shop[button.dataset.shopField] === button.dataset.value)));
  }
}
