// 真心话大冒险：三档尺度，抽完一轮才会重复。
import { createDeck } from '../core/index.js';
import { TD_LEVELS, TD_CARDS } from '../data/content.js';
import { h, shell, segmented, beep, unlockAudio } from './ui.js';

export function mount(game) {
  const { root, stage, dock } = shell(game);
  let level = TD_LEVELS[0].id;
  const decks = {};
  const deckFor = (lv, kind) => (decks[`${lv}:${kind}`] ??= createDeck(TD_CARDS[lv][kind]));

  const kindEl = h('span', { class: 'td-kind' }, 'TRUTH OR DARE');
  const text = h('p', { class: 'card-text' }, '选一个，抽一张');
  const card = h('div', { class: 'card td-card block' }, kindEl, text);
  const levelHint = h('p', { class: 'hint' }, TD_LEVELS[0].hint);

  function draw(kind) {
    unlockAudio();
    beep(kind === 'truth' ? 660 : 440, 80, 'triangle');
    kindEl.textContent = kind === 'truth' ? '真心话 · TRUTH' : '大冒险 · DARE';
    text.textContent = deckFor(level, kind).draw();
    card.classList.remove('flip');
    void card.offsetWidth;
    card.classList.add('flip');
  }

  stage.append(
    segmented(TD_LEVELS.map((l) => ({ value: l.id, label: l.name })), level, (v) => {
      level = v;
      levelHint.textContent = TD_LEVELS.find((l) => l.id === v).hint;
    }),
    levelHint, card,
    h('p', { class: 'hint' }, '不想答、不想做，喝一口就能跳过。'));
  dock.append(
    h('button', { class: 'btn', onclick: () => draw('truth') }, '真心话'),
    h('button', { class: 'btn btn-main', onclick: () => draw('dare') }, '大冒险'));

  return { root, destroy() {} };
}
