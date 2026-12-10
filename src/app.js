import { startFirstActCamera } from './first-act-camera.js';
import { startPrologueCamera } from './prologue-camera.js';
import { AudioController } from './audio.js';
import { bull, icon } from './art.js';
import { chapters } from './content.js';
import { dialogMarkup, shell } from './scenes.js';
import { clamp, ramp, save, state } from './state.js';
import {paintWorkshopLight} from './workshop-light.js';
import { WorkshopScene } from './workshop.js';


const byId = (id) => document.getElementById(id);
byId('app').innerHTML = shell();
byId('origin').addEventListener('design-finished',event => {
  if(state.legs!==event.detail.legs){
    state.trace=state.heat=state.bend=state.seal=0;
    state.tested=state.lit=false;
    state.modules=[];
    state.craftIndex=0;
    workshop.torchX=workshop.torchY=undefined;
  }
  state.legs=event.detail.legs;
  state.design=true;
  state.enteredWorkshop=false;
  save();
  workshop.refreshDesign();
  workshop.panels.forEach((_,i)=>workshop.render(i));
  renderLighting();
  syncAccess();
});
byId('origin').addEventListener('design-edit',()=>{
  state.design=false;
  state.enteredWorkshop=false;
  save();syncAccess();
});
startFirstActCamera();
startPrologueCamera();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const audio = new AudioController();
const sceneElements = chapters.map(([id]) => byId(id));
const navItems = [...document.querySelectorAll('.side-nav a')];
const dialogue = byId('story-dialog');
const dialogContent = byId('dialog-content');
let dialogueTrigger;
let active = -1;

function go(target, instant = false) {
  if(typeof target==='string' && byId(target)?.closest('[hidden]')){
    target=state.enteredWorkshop?'craft-'+Math.min(6,state.craftIndex+1):'wish-study';
    history.replaceState(null,'','#'+target);
  }
  const element = typeof target === 'string' ? byId(target) : null;
  const top = element ? element.getBoundingClientRect().top + scrollY : target;
  const needsOffset = ['origin', 'epilogue', 'ending'].includes(target);
  const barHeight = document.querySelector('.masthead').offsetHeight;
  const animate = !reduced.matches && !instant && ['ending'].includes(target);
  window.scrollTo({ top: Math.max(0, top - (needsOffset ? barHeight : 0)), behavior: animate ? 'smooth' : 'instant' });
}

const workshop = new WorkshopScene(byId('workshop'),audio);

function syncChapterLinks(root){
  for(const link of root.querySelectorAll('.side-nav a,.chapter-list a')){
    const locked=byId(link.hash.slice(1))?.hidden;
    if(locked){
      link.setAttribute('aria-disabled','true');
      link.title=state.enteredWorkshop?'请先完成工坊工序':'请先完成牛形设计';
    }else{
      link.removeAttribute('aria-disabled');
      link.removeAttribute('title');
    }
  }
}
function syncAccess(){
  const sectionWasHidden=workshop.section.hidden;
  workshop.section.hidden=!state.enteredWorkshop;
  workshop.panels.forEach((el,i)=>{
    const opening=sectionWasHidden || el.hidden;
    el.hidden=i>state.craftIndex;
    if(state.enteredWorkshop && !el.hidden){
      paintWorkshopLight(el,i);
      if(opening)workshop.render(i);
    }
  });
  const locked=!state.enteredWorkshop || state.craftIndex<6;
  for(const id of ['lighting','city','epilogue'])byId(id).hidden=locked;
  document.querySelector('.site-footer').hidden=locked;
  syncChapterLinks(document);
}
byId('workshop').addEventListener('craft-access',syncAccess);
byId('workshop').addEventListener('craft-next',event=>{
  const target=event.detail;
  history.replaceState(null,'','#'+target);
  const section=byId(target);
  section.querySelector('h2')?.focus({preventScroll:true});
  section.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
});
document.querySelector('.form-next').addEventListener('click',()=>{
  if(state.design){state.enteredWorkshop=true;save();syncAccess();}
});
syncAccess();


function openDialog(key, trigger) {
  dialogueTrigger = trigger;
  dialogContent.innerHTML = dialogMarkup(key);
  syncChapterLinks(dialogContent);
  dialogue.dataset.kind = key;
  dialogue.showModal();
  document.documentElement.classList.add('dialog-open');
  byId('dialog-close').focus();
}

dialogue.addEventListener('close', () => {
  document.documentElement.classList.remove('dialog-open');
  dialogueTrigger?.focus({ preventScroll: true });
});
dialogue.addEventListener('click', event => { if (event.target === dialogue) dialogue.close(); });
byId('dialog-close').addEventListener('click', () => dialogue.close());

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-dialog]');
  if (trigger) { openDialog(trigger.dataset.dialog, trigger); return; }
  const anchor = event.target.closest('a[href^="#"]');
  if (!anchor || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if(anchor.getAttribute('aria-disabled')==='true'){event.preventDefault();return;}
  const target = anchor.getAttribute('href').slice(1);
  if (!byId(target) || byId(target).classList.contains('wish-page')) return;
  event.preventDefault();
  if (dialogue.open) dialogue.close();
  history.replaceState(null, '', '#' + target);
  go(target);
  if (anchor.classList.contains('skip-link')) {
    byId(target).tabIndex = -1;
    byId(target).focus({ preventScroll: true });
  }
});

byId('sound').addEventListener('click', async () => {
  const enabled = await audio.toggle();
  byId('sound').setAttribute('aria-pressed', String(enabled));
  byId('sound').innerHTML = icon(enabled ? 'sound' : 'mute') + `<span>声音${enabled ? '开启' : '关闭'}</span>`;
});

function renderLighting() {
  byId('lighting').classList.toggle('energized', state.lit);
  const power = byId('street-power');
  power.setAttribute('aria-pressed', String(state.lit));
  power.querySelector('span').textContent = state.lit ? '关闭街道电源' : '点亮森美餐厅';
  byId('lighting-status').textContent = state.lit ? '从此，街上多了一个容易被认出的名字。' : '一头牛，终于从设计稿走进街道。白色的牛形轮廓、绿色的英文和橙红色的中文，在夜色中亮起。';
}
byId('street-power').addEventListener('click', () => {
  state.lit = !state.lit;
  renderLighting();
  audio.cue('power');
  save();
});

function revealEnding(mode, jump = true) {
  const epilogue = byId('epilogue');
  const cow = byId('find-cow');
  epilogue.classList.add('past');
  if (mode === 'found') {
    state.found = true;
    save();
    epilogue.classList.add('found');
    byId('hint').disabled = true;
    cow.disabled = true;
    audio.cue('glass');
  }
  byId('found-feedback').hidden = mode !== 'found';
  byId('ending').hidden = false;
  if (jump) {
    const title = byId('ending').querySelector('h3');
    title.tabIndex = -1;
    title.focus({ preventScroll:true });
    go('ending');
  }
}
byId('hint').addEventListener('click', event => {
  const epilogue = byId('epilogue');
  const hinted = epilogue.classList.toggle('hinted');
  event.target.setAttribute('aria-pressed', String(hinted));
  event.target.textContent = hinted ? '提示：看看右边楼上的白色轮廓' : '给我一点提示';
});
byId('find-cow').addEventListener('click', () => revealEnding('found'));
byId('skip-search').addEventListener('click', () => revealEnding('skip'));

renderLighting();
if (state.found) revealEnding('found', false);

const [intro, origin, workshopSection, lighting, city] = sceneElements;

const reading = document.querySelector('.reading-progress');
let queued = false;
const set = (element, values) => Object.entries(values).forEach(([key, value]) => {
  element.style.setProperty('--' + key, typeof value === 'number' ? value.toFixed(4) : value);
});
const within = (section, position) => clamp((position - section.offsetTop) / Math.max(1, section.offsetHeight - section.firstElementChild.offsetHeight));

function update() {
  queued = false;
  const y = window.scrollY;
  const viewport = window.innerHeight;
  let current = 0;
  sceneElements.forEach((section, index) => { if (!section.hidden && y + Math.min(viewport * .36, 280) >= section.offsetTop) current = index; });
  if (current !== active) {
    active = current;
    audio.setScene(active);
    navItems.forEach((item, index) => {
      if (index === active) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    });
  }
  const quick = reduced.matches;
  const readingPrologue = y + 25 < intro.offsetTop + intro.offsetHeight;
  document.body.classList.toggle('in-prologue', readingPrologue);
  document.body.classList.toggle('in-first-act', !readingPrologue && (workshopSection.hidden || y + 25 < workshopSection.offsetTop));
  document.body.classList.toggle('prologue-paper', readingPrologue && byId('drawing-beat').getBoundingClientRect().top <= 25);

  if (!lighting.hidden && y + viewport >= lighting.offsetTop && y <= city.offsetTop + viewport) {
    const progress = within(lighting, y);
    set(lighting, { camera: quick ? 0 : .85 - progress * .85, install: quick ? 1 : ramp(progress,0,.45), night: ramp(progress,.14,.7), 'light-copy': quick ? 1 : ramp(progress,0,.27) });
    lighting.classList.toggle('installation-ready', quick || progress >= .2);
  }
  if (!city.hidden && y + viewport >= city.offsetTop && y < city.offsetTop + city.offsetHeight + viewport) {
    const progress = within(city, y);
    set(city, { camera: quick ? 0 : 1-progress, spread: quick ? 1 : progress, 'city-bright': quick ? 1 : ramp(progress,.12,.87) });
    city.dataset.beat = String(progress < .3 ? 0 : progress < .69 ? 1 : 2);
  }
  const section=sceneElements[current];
  const length=section===workshopSection?workshop.panels[0].offsetHeight*workshop.panels.length:section.offsetHeight;
  const fraction=clamp((y-section.offsetTop)/Math.max(1,length-(current===sceneElements.length-1?viewport:0)));
  reading.style.transform=`scaleX(${(current+fraction)/sceneElements.length})`;
}

function schedule() {
  if (!queued) { queued = true; requestAnimationFrame(update); }
}
addEventListener('scroll', schedule, { passive:true });
addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);
update();
addEventListener('hashchange',()=>{if(byId(location.hash.slice(1))?.closest('[hidden]'))go(location.hash.slice(1),true);});
if (location.hash && byId(location.hash.slice(1))) {
  requestAnimationFrame(() => go(location.hash.slice(1), true));
}
