// 骰盅：1–6 颗骰子，盖盅 / 按住偷看 / 开盅。
import { rollDice, summarize, MAX_DICE } from '../core/index.js';
import { h, shell, stepper, beep, buzz, unlockAudio } from './ui.js';

// 九宫格里每个点数要亮的格子（0–8）
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

export function mount(game) {
  const { root, stage, dock } = shell(game);
  let count = 5;
  let dice = rollDice(count);
  let covered = true;
  let peeking = false;
  let shakeTimer = null;

  const tray = h('div', { class: 'tray' });
  const result = h('div', { class: 'dice-result' });
  const hint = h('p', { class: 'hint' });
  const peekBtn = h('button', { class: 'btn' }, '偷看');
  const openBtn = h('button', { class: 'btn', onclick: () => { covered = !covered; render(); } });
  const shakeBtn = h('button', { class: 'btn btn-main', onclick: shake }, '摇');

  const peek = (on) => (e) => { e.preventDefault(); peeking = on; render(); };
  peekBtn.addEventListener('pointerdown', peek(true));
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) peekBtn.addEventListener(ev, peek(false));
  peekBtn.addEventListener('contextmenu', (e) => e.preventDefault());

  function render() {
    const visible = !covered || peeking;
    tray.replaceChildren(...dice.map((v) =>
      h('div', { class: `die${visible ? '' : ' hidden'}`, 'data-v': visible ? v : null },
        Array.from({ length: 9 }, (_, i) => h('span', { class: `pip${visible && PIPS[v].includes(i) ? ' on' : ''}` })))));
    if (visible) {
      const s = summarize(dice);
      result.replaceChildren(
        h('span', { class: 'dice-sum num neon-text' }, s.sum),
        h('span', { class: 'label' }, `${s.pattern} · 共 ${dice.length} 颗`));
    } else {
      result.replaceChildren(h('span', { class: 'label' }, '盅已盖好'));
    }
    hint.textContent = covered ? '吹牛时按住“偷看”，只给自己看。' : '已开盅，所有人可见。';
    openBtn.textContent = covered ? '开盅' : '盖上';
    peekBtn.disabled = !covered;
  }

  function shake() {
    unlockAudio();
    clearInterval(shakeTimer);
    covered = true;
    peeking = false;
    tray.classList.add('shaking');
    shakeBtn.disabled = true;
    let n = 0;
    shakeTimer = setInterval(() => {
      beep(300 + Math.random() * 500, 30, 'triangle', 0.05);
      buzz(15);
      if (++n >= 8) {
        clearInterval(shakeTimer);
        dice = rollDice(count);
        tray.classList.remove('shaking');
        shakeBtn.disabled = false;
        render();
      }
    }, 80);
  }

  stage.append(
    h('span', { class: 'label' }, '骰子数量'),
    stepper(count, 1, MAX_DICE, (v) => { count = v; dice = rollDice(count); covered = true; render(); }),
    tray, result, hint);
  dock.append(peekBtn, openBtn, shakeBtn);
  render();

  return { root, destroy: () => clearInterval(shakeTimer) };
}
