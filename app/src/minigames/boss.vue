<template>
  <GameShell id="boss" ref="shell">
    <template v-if="!agreed">
      <image class="hero" src="/static/art/mate-boss.svg" mode="aspectFit" />
      <text class="pop gate-t">{{ t('这个游戏有点暧昧') }}</text>
      <text class="gate-p">{{ t('牌上会有牵手、对视、耳语这类亲近的动作。两个人都满 18 岁、都愿意，再开始。') }}</text>
      <text class="gate-p">{{ t('哪张都能跳过，不用喝。任何一方喊停，马上停。') }}</text>
    </template>
    <template v-else>
      <text class="mg-hint">{{ t('猜拳赢的人说了算') }}</text>
      <Card :key="cardKey" class="face" art="mate-boss" :kicker="card[0]" :text="card[1]" />
      <text class="fine">{{ t('满 18 岁 · 都愿意 · 喊停就停') }}</text>
    </template>
    <template #dock>
      <view v-if="!agreed" class="gate">
        <view class="mg-btn main yes" hover-class="mg-btn-hover" @click="agree">{{ t('我们都满 18 岁，都愿意') }}</view>
        <view class="no" @click="leave">{{ t('不玩了') }}</view>
      </view>
      <template v-else>
        <view class="mg-btn stop" hover-class="mg-btn-hover" @click="stop">{{ t('停') }}</view>
        <view class="mg-btn" hover-class="mg-btn-hover" @click="next">{{ t('跳过') }}</view>
        <view class="mg-btn main wide" hover-class="mg-btn-hover" @click="next">{{ t('下一张') }}</view>
      </template>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 听我的：成人向双人卡。每次进来都要重新确认，不记住；跳过没有惩罚；停按钮一直在。
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import { ADULT_GAMES } from '@/utils/minigame-catalog.js';
import GameShell from './components/GameShell.vue';
import Card from './components/Card.vue';
import { createDeck } from './core/index.js';
import { content } from './content-pick.js';
import { tap, type ShellRef } from './fx';

const shell = ref<ShellRef>();
const deck = createDeck(content().BOSS_CARDS);
const agreed = ref(false);
const card = ref<string[]>(deck.draw());
const cardKey = ref(0);

const leave = () => uni.switchTab({ url: '/pages/games/games' });
if (!ADULT_GAMES) leave();

function agree() {
  agreed.value = true;
  tap();
}
function next() {
  card.value = deck.draw();
  cardKey.value++;
  tap();
}
function stop() {
  shell.value?.flash({ title: t('停'), art: 'mate-ice', lines: [t('这局到这儿'), t('歇一会儿再说')], stats: { cards: cardKey.value + 1 }, onClose: () => (agreed.value = false) });
}
</script>

<style lang="scss" scoped>
.hero { width: 400rpx; height: 460rpx; }
.short .hero { width: 300rpx; height: 340rpx; }
.gate-t { margin: 26rpx 0 14rpx; font-size: 72rpx; line-height: 1.1; }
.gate-p { max-width: 600rpx; margin-top: 14rpx; font-size: 32rpx; font-weight: 600; line-height: 1.55; }
.gate { flex: 1; display: flex; flex-direction: column; align-items: center; }
.gate .yes { flex: none; width: calc(100% - 20rpx); font-size: 40rpx; }
.no { padding: 26rpx 60rpx 0; font-size: 32rpx; font-weight: 700; opacity: .8; }
.face { margin-top: 26rpx; }
.fine { margin-top: 26rpx; font-size: 28rpx; font-weight: 600; opacity: .8; }
.mg-btn.stop { background: #ffd400; }
.mg-btn.wide { flex: 1.4; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
