// 界面层的小工具：建 DOM、声音、震动、通用外壳。只有这一层和 games/*.js 依赖浏览器。
import { RULES } from '../data/content.js';

/** h('div', {class:'x', onclick}, child, 'text') */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // 只用于本文件内的静态 SVG
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}

/** 霓虹灯管风格的线条图标（原创绘制）。 */
const ICON_PATHS = {
  grab: '<path d="M14 26V11a3 3 0 0 1 6 0v11m0-2v-4a3 3 0 0 1 6 0v6m0-3a3 3 0 0 1 6 0v5m0-2a3 3 0 0 1 6 0v8c0 7-5 11-12 11-6 0-9-3-12-8l-5-8a3 3 0 0 1 5-3l0 0 3 4"/>',
  dice: '<rect x="7" y="7" width="34" height="34" rx="8"/><circle cx="17" cy="17" r="1.6"/><circle cx="31" cy="17" r="1.6"/><circle cx="24" cy="24" r="1.6"/><circle cx="17" cy="31" r="1.6"/><circle cx="31" cy="31" r="1.6"/>',
  number: '<circle cx="22" cy="28" r="14"/><path d="M31 17l4-4m0 0c2-3 5-3 7-1m-7 1l-2-2"/><path d="M17 27c0-3 2-5 5-5"/>',
  fuse: '<path d="M24 6v6m-9 3h18l-2 5H17z"/><circle cx="24" cy="30" r="12"/><path d="M24 24v6l4 3"/>',
  truth: '<rect x="6" y="12" width="22" height="30" rx="4" transform="rotate(-8 17 27)"/><rect x="21" y="8" width="22" height="30" rx="4" transform="rotate(9 32 23)"/><path d="M30 20c0-2 2-3 3.500-2.500 2 .600 2 3 0 4.500l-1.500 1.500m-.300 4h.100"/>',
  spy: '<path d="M6 22h36M12 22l3-11c.500-2 2-2 3-1.500l3 1.500c2 1 4 1 6 0l3-1.500c1-.500 2.500-.500 3 1.500l3 11"/><circle cx="16" cy="32" r="6"/><circle cx="32" cy="32" r="6"/><path d="M22 31c1.200-1 2.800-1 4 0"/>',
  back: '<path d="M30 10L16 24l14 14"/>',
};
export function icon(name, cls = '') {
  return h('span', {
    class: cls,
    'aria-hidden': 'true',
    html: `<svg viewBox="0 0 48 48" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] || ''}</svg>`,
  });
}

// ---- 声音与震动：都可能被系统拒绝，失败就安静地跳过 ----
let audioCtx = null;
/** 必须在点击事件里先调用一次，后面的定时提示音才放得出来。 */
export function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch { audioCtx = null; }
}
export function beep(freq = 880, ms = 70, type = 'square', vol = 0.08) {
  if (!audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + ms / 1000);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + ms / 1000);
  } catch { /* 忽略 */ }
}
export function boom() {
  beep(140, 600, 'sawtooth', 0.2);
  beep(70, 800, 'square', 0.15);
  buzz([120, 60, 260]);
}
export function buzz(pattern = 30) {
  try { navigator.vibrate?.(pattern); } catch { /* 忽略 */ }
}

/** 规则弹层。 */
export function showRules(game) {
  const close = () => mask.remove();
  const mask = h('div', { class: 'sheet-mask', 'data-hue': game.hue, onclick: (e) => e.target === mask && close() },
    h('div', { class: 'sheet', role: 'dialog', 'aria-label': `${game.name}玩法` },
      h('h2', {}, `${game.name} · 玩法`),
      h('ol', {}, (RULES[game.id] || []).map((r) => h('li', {}, r))),
      h('button', { class: 'btn btn-main', onclick: close }, '知道了'),
    ));
  document.body.append(mask);
}

/**
 * 游戏外壳：顶栏（返回 / 标题 / 玩法）+ 舞台 + 底部按钮区。
 * 返回 { root, stage, dock, flash }，各游戏往 stage / dock 里填内容。
 */
export function shell(game) {
  const stage = h('main', { class: 'stage' });
  const dock = h('footer', { class: 'dock' });
  const root = h('section', { class: 'game', 'data-hue': game.hue },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', 'aria-label': '返回首页', onclick: () => { location.hash = ''; } }, icon('back')),
      h('h1', { class: 'bar-title' }, game.name),
      h('button', { class: 'pill-btn', onclick: () => showRules(game) }, '玩法'),
    ),
    stage, dock);

  /** 全屏闪爆，点任意位置关闭后回调。 */
  function flash({ title, lines = [], hue, onClose }) {
    const el = h('div', { class: 'flash', 'data-hue': hue || game.hue, role: 'alertdialog' },
      h('div', { class: 'big' }, title),
      lines.map((t) => h('p', {}, t)),
      h('small', {}, '点任意位置继续'));
    const shownAt = Date.now();
    el.addEventListener('click', () => {
      if (Date.now() - shownAt < 500) return; // 防止手快误触直接跳过
      el.remove();
      onClose?.();
    });
    root.append(el);
    return el;
  }
  return { root, stage, dock, flash };
}

/** 分段选择器。 */
export function segmented(options, value, onChange) {
  const el = h('div', { class: 'seg', role: 'group' });
  const render = () => {
    el.replaceChildren(...options.map((o) =>
      h('button', { 'aria-pressed': String(o.value === value), onclick: () => { value = o.value; render(); onChange(value); } }, o.label)));
  };
  render();
  return el;
}

/** 数量加减器。 */
export function stepper(value, min, max, onChange) {
  const val = h('span', { class: 'stepper-val num' }, value);
  const set = (v) => { value = Math.min(max, Math.max(min, v)); val.textContent = value; onChange(value); };
  return h('div', { class: 'stepper' },
    h('button', { class: 'icon-btn', 'aria-label': '减少', onclick: () => set(value - 1) }, '−'),
    val,
    h('button', { class: 'icon-btn', 'aria-label': '增加', onclick: () => set(value + 1) }, '+'));
}
