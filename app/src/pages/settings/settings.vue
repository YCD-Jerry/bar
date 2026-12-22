<template>
  <view class="page">
    <view class="top">
      <TopBar back :title="t('设置')" />
      <!-- 两种语言各站一只酒搭子，说话的那只站直，另一只缩在后面 -->
      <view class="langs">
        <view v-for="l in LANGS" :key="l.id" class="lang" :class="{ on: lang === l.id }" @click="speak(l.id)">
          <view class="bubble"><text class="disp hi">{{ l.hi }}</text></view>
          <image class="mate" :src="`/static/art/mate-${l.mate}.svg`" mode="aspectFit" />
          <text class="disp name">{{ l.name }}</text>
        </view>
      </view>
    </view>

    <view class="list">
      <view v-if="user" class="item">
        <view class="col"><text class="strong">{{ t('昵称') }}</text><text class="soft">{{ t('同桌的人会看到') }}</text></view>
        <input class="nick" v-model="nick" maxlength="12" confirm-type="done" @confirm="rename" />
        <view v-if="nick.trim() && nick.trim() !== user.nickname" class="save" @click="rename">{{ t('保存') }}</view>
      </view>
      <view v-if="user?.phone" class="item">
        <view class="col"><text class="strong">{{ t('手机号') }}</text></view>
        <text class="value">{{ user.phone }}</text>
      </view>
      <view class="item" @click="toggleBuzz">
        <view class="col"><text class="strong">{{ t('游戏震动') }}</text><text class="soft">{{ t('炸弹倒计时、摇骰子时手机会震') }}</text></view>
        <view class="switch" :class="{ on: buzz }"><view class="knob" /></view>
      </view>
      <button v-if="user" class="btn out" @click="logout">{{ t('退出登录') }}</button>
      <text class="ver">{{ t('版本 {v}', { v: VERSION }) }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { api } from '@/api';
import TopBar from '@/components/TopBar.vue';
import { userStore } from '@/store/user';
import { ask, lang, setLang, t, type Lang } from '@/utils/i18n';
import { buzz, setBuzz } from '@/utils/prefs';
import { say } from '@/utils/screen';
import { track } from '@/utils/track';

// 语言名和招呼用各自的语言写，看不懂当前界面的人也找得到
const LANGS: { id: Lang; name: string; hi: string; mate: string }[] = [
  { id: 'zh', name: '中文', hi: '干杯', mate: 'beer' },
  { id: 'en', name: 'English', hi: 'Cheers', mate: 'lemon' },
];
const VERSION = uni.getSystemInfoSync().appVersion || '1.0.0';

const user = computed(() => userStore.user);
const nick = ref('');
watch(() => user.value?.nickname, (n) => (nick.value = n ?? ''), { immediate: true });

function speak(id: Lang) {
  if (id === lang.value) return;
  setLang(id);
  track('lang_change', { lang: id });
  say(id === 'zh' ? '说中文了' : 'Now in English', { art: id === 'zh' ? 'mate-beer' : 'mate-lemon', ms: 1600 });
}
function toggleBuzz() {
  setBuzz(!buzz.value);
  if (buzz.value) uni.vibrateShort({ fail: () => undefined });
}
async function rename() {
  const nickname = nick.value.trim();
  if (!nickname || nickname === user.value?.nickname) return;
  await api.updateMe({ nickname });
  await userStore.load();
  uni.hideKeyboard();
  say(t('改好了'), { note: t('下一桌就用这个名字'), art: 'mate-mint' });
}
async function logout() {
  if (!(await ask(t('退出登录？'), t('订单都还在，再登录就能看到。')))) return;
  userStore.logout();
  uni.switchTab({ url: '/pages/mine/mine' });
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $paper; color: $ink; }
.top { background: $purple; color: $white; border-radius: 0 0 60rpx 60rpx; overflow: hidden; }
.langs { display: flex; padding: 20rpx 24rpx 36rpx; }
.lang { flex: 1; margin: 0 10rpx; padding: 26rpx 0 30rpx; border-radius: 52rpx; display: flex; flex-direction: column; align-items: center; background: rgba(17, 17, 20, .2); transition: background .2s, color .2s; }
.lang.on { background: $yellow; color: $ink; }
.bubble { padding: 10rpx 28rpx; border-radius: 999rpx; background: $white; color: $ink; opacity: 0; transform: translateY(24rpx) scale(.6); transition: transform .4s cubic-bezier(.2, 1.7, .4, 1), opacity .15s; }
.on .bubble { opacity: 1; transform: none; }
.hi { font-size: 34rpx; line-height: 1.2; }
.mate { width: 210rpx; height: 210rpx; margin: 4rpx 0 14rpx; opacity: .75; transform: scale(.8); transform-origin: 50% 100%; transition: transform .4s cubic-bezier(.2, 1.7, .4, 1), opacity .2s; }
.on .mate { opacity: 1; transform: none; }
.name { font-size: 46rpx; line-height: 1.1; }
.list { padding: 24rpx 24rpx calc(60rpx + env(safe-area-inset-bottom)); }
.item { display: flex; align-items: center; min-height: 132rpx; box-sizing: border-box; margin-bottom: 16rpx; padding: 24rpx 32rpx; border-radius: 40rpx; background: $white; }
.col { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.strong { font-size: 32rpx; font-weight: 800; }
.soft { margin-top: 4rpx; font-size: 26rpx; font-weight: 600; line-height: 1.4; opacity: .6; }
.value { font-size: 30rpx; font-weight: 700; }
.nick { flex: none; width: 270rpx; height: 80rpx; box-sizing: border-box; padding: 0 26rpx; border-radius: 26rpx; background: $paper; font-size: 30rpx; font-weight: 700; text-align: center; }
.save { flex: none; margin-left: 20rpx; padding: 18rpx 30rpx; border-radius: 999rpx; background: $yellow; font-size: 28rpx; font-weight: 800; }
.switch { flex: none; margin-left: 24rpx; box-sizing: border-box; width: 112rpx; height: 68rpx; padding: 8rpx; border-radius: 999rpx; background: #c9cad1; transition: background .2s; }
.switch.on { background: $ink; }
.knob { width: 52rpx; height: 52rpx; border-radius: 50%; background: $white; transition: transform .3s cubic-bezier(.2, 1.5, .4, 1); }
.on .knob { transform: translateX(44rpx); background: $yellow; }
.out { margin-top: 32rpx; }
.ver { display: block; margin-top: 32rpx; text-align: center; font-size: 26rpx; font-weight: 600; opacity: .5; }
</style>
