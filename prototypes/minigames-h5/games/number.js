// 数字炸弹：轮流猜数，范围越缩越小。
import { createNumberBomb, guess, remaining } from '../core/index.js';
import { h, shell, segmented, beep, boom, buzz, unlockAudio } from './ui.js';

export function mount(game) {
  const { root, stage, dock, flash } = shell(game);
  let max = 100;
  let state = createNumberBomb({ max });
  let entry = '';

  const low = h('span', { class: 'num neon-text' });
  const high = h('span', { class: 'num neon-text' });
  const status = h('p', { class: 'hint' });
  const entryEl = h('div', { class: 'entry num' });
  const sizePicker = segmented([50, 100, 200].map((v) => ({ value: v, label: `1–${v}` })), max, (v) => { max = v; reset(); });

  const pad = h('div', { class: 'pad' },
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => h('button', { onclick: () => type(String(d)) }, d)),
    h('button', { 'aria-label': '删除', onclick: () => { entry = entry.slice(0, -1); render(); } }, '⌫'),
    h('button', { onclick: () => type('0') }, 0),
    h('button', { class: 'ok', onclick: submit }, '猜'));

  function render() {
    low.textContent = state.low + 1;
    high.textContent = state.high - 1;
    entryEl.textContent = entry || '_';
    const left = remaining(state);
    status.textContent = left === 1
      ? '只剩一个数了，轮到谁谁认命。'
      : `第 ${state.turns + 1} 位来猜，还剩 ${left} 个数。`;
  }

  function type(d) {
    unlockAudio();
    if (entry.length >= 3) return;
    entry = (entry + d).replace(/^0+/, '');
    render();
  }

  function submit() {
    if (!entry) return;
    const { state: next, result } = guess(state, Number(entry));
    if (result === 'invalid') {
      entryEl.classList.remove('bad');
      void entryEl.offsetWidth;
      entryEl.classList.add('bad');
      status.textContent = `只能猜 ${state.low + 1} 到 ${state.high - 1} 之间的数。`;
      buzz(40);
      entry = '';
      entryEl.textContent = '_';
      return;
    }
    state = next;
    if (result === 'boom') {
      boom();
      flash({
        title: entry,
        hue: 'coral',
        lines: ['炸了！这位喝', `一共猜了 ${state.turns} 次`],
        onClose: reset,
      });
    } else {
      beep(result === 'low' ? 520 : 760, 90, 'triangle');
    }
    entry = '';
    render();
  }

  function reset() {
    state = createNumberBomb({ max });
    entry = '';
    entryEl.classList.remove('bad');
    render();
  }

  stage.append(
    h('span', { class: 'label' }, '炸弹藏在'),
    h('div', { class: 'range' }, low, h('span', { class: 'range-sep' }, '到'), high),
    status, entryEl, pad);
  dock.append(sizePicker, h('button', { class: 'btn', onclick: reset }, '重开'));
  dock.style.alignItems = 'center';
  render();

  return { root, destroy() {} };
}
