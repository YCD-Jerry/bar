// 谁是卧底：选人数 → 传手机看词 → 投票出局 → 判胜负。
import { deal, eliminate, winner, recommendedSetup, pick, MIN_PLAYERS, MAX_PLAYERS } from '../core/index.js';
import { SPY_PAIRS } from '../data/content.js';
import { h, shell, stepper, beep, boom, unlockAudio } from './ui.js';

const ROLE_NAME = { civilian: '平民', undercover: '卧底', blank: '白板' };

export function mount(game) {
  const { root, stage, dock, flash } = shell(game);
  let count = 6;
  let state = null;
  let viewing = 0; // 发牌阶段：轮到第几位看词

  const setView = (stageNodes, dockNodes) => {
    stage.replaceChildren(...stageNodes);
    dock.replaceChildren(...dockNodes);
  };

  function setup() {
    state = null;
    const info = h('p', { class: 'hint' });
    const describe = () => {
      const r = recommendedSetup(count);
      info.textContent = `${count} 人局：${r.undercovers} 个卧底${r.blanks ? `，${r.blanks} 个白板` : ''}，其余是平民。`;
    };
    describe();
    setView(
      [h('span', { class: 'label' }, '几个人玩'),
        stepper(count, MIN_PLAYERS, MAX_PLAYERS, (v) => { count = v; describe(); }),
        info],
      [h('button', { class: 'btn btn-main', onclick: () => {
        unlockAudio();
        state = deal({ playerCount: count, pair: pick(Math.random, SPY_PAIRS) });
        viewing = 0;
        passTo();
      } }, '发词')]);
  }

  // 发牌：先显示"请第 N 位接手机"，点了才亮词，看完再传
  function passTo() {
    setView(
      [h('span', { class: 'label' }, '请把手机交给'),
        h('div', { class: 'big num neon-text' }, `${viewing + 1} 号`),
        h('p', { class: 'hint' }, '确认周围没人偷看，再点下面的按钮。')],
      [h('button', { class: 'btn btn-main', onclick: reveal }, '看我的词')]);
  }

  function reveal() {
    beep(660, 60, 'triangle');
    const p = state.players[viewing];
    const last = viewing === state.players.length - 1;
    setView(
      [h('span', { class: 'label' }, `${viewing + 1} 号的词`),
        h('div', { class: 'secret neon-text' }, p.role === 'blank' ? '（白板）' : p.word),
        h('p', { class: 'hint' }, p.role === 'blank' ? '你没有词，听别人怎么说，混过去。' : '记住它，别念出来。')],
      [h('button', { class: 'btn btn-main', onclick: () => { viewing++; last ? vote() : passTo(); } }, last ? '记住了，开始' : '记住了，传给下一位')]);
  }

  function vote() {
    const alive = state.players.filter((p) => p.alive).length;
    setView(
      [h('span', { class: 'label' }, `还剩 ${alive} 人`),
        h('p', { class: 'hint' }, '每人一句话描述自己的词，然后投票。点被投出的人。'),
        h('div', { class: 'seats' }, state.players.map((p, i) =>
          h('button', {
            class: `seat${p.alive ? '' : ' out'}`,
            'data-role': p.alive ? null : p.role,
            onclick: () => out(i),
          }, h('b', {}, i + 1), p.alive ? '在场' : ROLE_NAME[p.role])))],
      [h('button', { class: 'btn', onclick: setup }, '重新开局')]);
  }

  function out(i) {
    const p = state.players[i];
    state = eliminate(state, i);
    const w = winner(state);
    if (w) {
      boom();
      flash({
        title: w === 'civilians' ? '平民赢' : '卧底赢',
        hue: w === 'civilians' ? 'lime' : 'pink',
        lines: [
          `${i + 1} 号是${ROLE_NAME[p.role]}`,
          `平民词：${state.civilianWord}　卧底词：${state.undercoverWord}`,
          w === 'civilians' ? '卧底和白板喝' : '平民喝',
        ],
        onClose: setup,
      });
    } else {
      beep(p.role === 'civilian' ? 300 : 880, 160, 'triangle');
      flash({
        title: `${i + 1} 号`,
        hue: p.role === 'civilian' ? 'violet' : 'lime',
        lines: [`是${ROLE_NAME[p.role]}`, p.role === 'civilian' ? '冤枉好人了，游戏继续' : '抓到一个，游戏继续'],
        onClose: vote,
      });
    }
  }

  setup();
  return { root, destroy() {} };
}
