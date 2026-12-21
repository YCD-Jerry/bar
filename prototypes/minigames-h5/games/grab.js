// 抓手指：手机当庄家蹦词，口令词一出全屏闪爆。
import { buildRound, pick } from '../core/index.js';
import { GRAB_SETS, GRAB_FILLERS } from '../data/content.js';
import { h, shell, segmented, beep, boom, buzz, unlockAudio } from './ui.js';

export function mount(game) {
  const { root, stage, dock, flash } = shell(game);
  let set = GRAB_SETS[0];
  let timer = null;
  let running = false;

  const word = h('div', { class: 'big grab-word neon-text' }, '准备');
  const target = h('b', { class: 'neon-text' }, set.trigger);
  const hint = h('p', { class: 'hint' }, '手机放桌子中间。口令出现，掌心抓、手指逃。');
  const picker = segmented(GRAB_SETS.map((s) => ({ value: s.trigger, label: s.trigger })), set.trigger, (v) => {
    set = GRAB_SETS.find((s) => s.trigger === v);
    target.textContent = set.trigger;
  });
  const startBtn = h('button', { class: 'btn btn-main', onclick: start }, '开始');
  const randomBtn = h('button', { class: 'btn', onclick: () => {
    set = pick(Math.random, GRAB_SETS);
    target.textContent = set.trigger;
    picker.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === set.trigger)));
  } }, '随机口令');

  stage.append(
    h('div', { class: 'grab-target' }, h('span', { class: 'label' }, '本轮口令'), target),
    word, hint, picker);
  dock.append(randomBtn, startBtn);

  function show(text) {
    word.textContent = text;
    word.classList.remove('in');
    void word.offsetWidth; // 重新触发入场动画
    word.classList.add('in');
  }

  function setRunning(on) {
    running = on;
    picker.style.visibility = on ? 'hidden' : 'visible';
    randomBtn.disabled = on;
    startBtn.textContent = on ? '停' : '开始';
    hint.textContent = on ? '盯紧了，别被假口令骗到。' : '手机放桌子中间。口令出现，掌心抓、手指逃。';
  }

  function start() {
    unlockAudio();
    if (running) return stop();
    setRunning(true);
    const seq = buildRound({ trigger: set.trigger, decoys: set.decoys, fillers: GRAB_FILLERS });
    const countdown = ['3', '2', '1'];
    let i = 0;
    const next = () => {
      if (countdown.length) {
        show(countdown.shift());
        beep(520, 60);
        timer = setTimeout(next, 700);
        return;
      }
      const item = seq[i++];
      timer = setTimeout(() => {
        if (item.kind === 'trigger') {
          boom();
          setRunning(false);
          show(set.trigger);
          flash({ title: set.trigger, lines: ['抓！被抓住的喝', '一个没抓到，掌心喝'], onClose: () => show('再来') });
        } else {
          show(item.word);
          beep(item.kind === 'decoy' ? 700 : 620, 40, 'triangle', 0.05);
          buzz(12);
          next();
        }
      }, item.delayMs);
    };
    next();
  }

  function stop() {
    clearTimeout(timer);
    setRunning(false);
    show('准备');
  }

  return { root, destroy: () => clearTimeout(timer) };
}
