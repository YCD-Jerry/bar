// 定时炸弹：看题接龙传手机，引线长度随机。
import { createFuse, tickIntervalMs, createDeck, FUSE_PRESETS } from '../core/index.js';
import { FUSE_TOPICS } from '../data/content.js';
import { h, icon, shell, segmented, beep, boom, buzz, unlockAudio } from './ui.js';

export function mount(game) {
  const { root, stage, dock, flash } = shell(game);
  const deck = createDeck(FUSE_TOPICS);
  let preset = 'normal';
  let topicText = deck.draw();
  let tickTimer = null;
  let endAt = 0;
  let total = 0;
  let burning = false;

  const bomb = h('div', { class: 'bomb block' }, icon('fuse'));
  const topic = h('p', { class: 'topic' }, topicText);
  const hint = h('p', { class: 'hint' });
  const picker = segmented(
    Object.entries(FUSE_PRESETS).map(([value, p]) => ({ value, label: p.label })), preset, (v) => { preset = v; });
  const swapBtn = h('button', { class: 'btn', onclick: () => { topicText = deck.draw(); topic.textContent = topicText; } }, '换题');
  const mainBtn = h('button', { class: 'btn btn-main', onclick: () => (burning ? null : light()) }, '点燃');

  function setBurning(on) {
    burning = on;
    picker.style.visibility = on ? 'hidden' : 'visible';
    swapBtn.disabled = on;
    mainBtn.disabled = on;
    mainBtn.textContent = on ? '燃烧中' : '点燃';
    hint.textContent = on ? '说完马上传给下一位！' : '点燃后，说一个答案就把手机传下去。';
  }

  function light() {
    unlockAudio();
    total = createFuse(preset);
    endAt = Date.now() + total;
    setBurning(true);
    tick();
  }

  function tick() {
    const left = endAt - Date.now();
    if (left <= 0) return explode();
    beep(980, 45);
    buzz(10);
    bomb.classList.remove('tick');
    void bomb.offsetWidth;
    bomb.classList.add('tick');
    tickTimer = setTimeout(tick, Math.min(left, tickIntervalMs(1 - left / total)));
  }

  function explode() {
    boom();
    setBurning(false);
    flash({
      title: '嘭',
      lines: ['炸在谁手里，谁喝'],
      onClose: () => { topicText = deck.draw(); topic.textContent = topicText; },
    });
  }

  stage.append(bomb, h('span', { class: 'label' }, '本轮题目'), topic, hint, picker);
  dock.append(swapBtn, mainBtn);
  setBurning(false);

  return { root, destroy: () => clearTimeout(tickTimer) };
}
