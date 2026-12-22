<template>
  <GameShell id="riddle">
    <Card :key="cardKey" :art="open ? 'bulb-on' : 'bulb-off'" :kicker="t(open ? '答对的人，指定一个人喝' : '先喊出来的算')" :text="riddle[0]">
      <view v-if="open" class="answer pop">{{ riddle[1] }}</view>
    </Card>
    <template #dock>
      <view class="mg-btn" :class="{ main: open }" hover-class="mg-btn-hover" @click="next">{{ t('下一题') }}</view>
      <view v-if="!open" class="mg-btn main" hover-class="mg-btn-hover" @click="show">{{ t('看答案') }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 脑筋急转弯：念题抢答，答案在卡上翻出来。
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import GameShell from './components/GameShell.vue';
import Card from './components/Card.vue';
import { createDeck } from './core/index.js';
import { content } from './content-pick.js';
import { track } from '@/utils/track';
import { tap } from './fx';

const deck = createDeck(content().RIDDLES);
const riddle = ref<string[]>(deck.draw());
const open = ref(false);
const cardKey = ref(0);

function show() {
  open.value = true;
  tap();
  track('game_play', { game: 'riddle' });
}
function next() {
  open.value = false;
  riddle.value = deck.draw();
  cardKey.value++;
  tap();
}
</script>

<style lang="scss" scoped>
.answer { margin-top: auto; padding: 30rpx 36rpx; border-radius: 40rpx; background: #ffd400; font-size: 54rpx; line-height: 1.2; text-align: center; animation: mg-pop .35s cubic-bezier(.2, 1.8, .4, 1); }
.en .answer { font-size: 46rpx; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
