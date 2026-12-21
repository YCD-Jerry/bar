// 入口：首页灯牌墙 + 按 hash 切换游戏。每个游戏模块导出 mount(game) → { root, destroy }。
import { GAMES } from './data/content.js';
import { h, icon, unlockAudio } from './games/ui.js';
import * as grab from './games/grab.js';
import * as dice from './games/dice.js';
import * as number from './games/number.js';
import * as fuse from './games/fuse.js';
import * as truth from './games/truth.js';
import * as spy from './games/spy.js';

const VIEWS = { grab, dice, number, fuse, truth, spy };
const app = document.getElementById('app');
let current = null;

function home() {
  return h('section', { class: 'home' },
    h('header', { class: 'home-head' },
      h('span', { class: 'home-kicker' }, 'TONIGHT · SHANGHAI'),
      h('h1', { class: 'home-title neon-text' }, '今晚玩什么'),
      h('p', { class: 'home-sub' }, '六个酒桌游戏，一台手机就能开局。')),
    h('div', { class: 'wall' }, GAMES.map((g) =>
      h('button', { class: 'sign tube', 'data-hue': g.hue, onclick: () => { unlockAudio(); location.hash = g.id; } },
        h('div', { class: 'sign-body' },
          h('span', { class: 'sign-en' }, g.en),
          h('span', { class: 'sign-name neon-text' }, g.name),
          h('span', { class: 'sign-blurb' }, g.blurb),
          h('div', { class: 'chips' }, h('span', { class: 'chip' }, g.tag), h('span', { class: 'chip' }, g.players))),
        icon(g.id, 'sign-icon')))),
    h('footer', { class: 'home-foot' }, '理性饮酒 · 未成年人请勿饮酒 · 喝酒不开车'));
}

function route() {
  current?.destroy?.();
  current = null;
  document.querySelectorAll('.sheet-mask').forEach((el) => el.remove());
  const id = location.hash.replace('#', '');
  const game = GAMES.find((g) => g.id === id);
  if (game && VIEWS[id]) {
    current = VIEWS[id].mount(game);
    app.replaceChildren(current.root);
  } else {
    app.replaceChildren(home());
  }
  window.scrollTo(0, 0);
}

addEventListener('hashchange', route);
route();
