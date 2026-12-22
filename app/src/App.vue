<script setup lang="ts">
import { onHide, onLaunch } from '@dcloudio/uni-app';
import { userStore } from '@/store/user';
import { loadFullFont } from '@/utils/font';
import { flush, track } from '@/utils/track';

onLaunch(() => {
  loadFullFont();
  userStore.load();
  track('app_launch');
});
// 切到后台时立即上报，避免丢数据
onHide(flush);
</script>

<style lang="scss">
@import '@/styles/font.scss';
/* #ifdef H5 */
@font-face { font-family: 'ZujuFull'; src: url('@/static/h5/zuju-full.woff2') format('woff2'); font-display: swap; }
/* 底部标签默认是衬线字体，中文看不出来，英文会露馅 */
uni-tabbar, uni-modal, uni-picker, .uni-picker-container { font-family: -apple-system, 'PingFang SC', 'HarmonyOS Sans SC', 'MiSans', 'Helvetica Neue', Arial, sans-serif; font-weight: 600; }
/* 网页版系统弹窗：圆角跟上设计；默认会把英文单词从中间断开 */
uni-modal .uni-modal { border-radius: 24px; }
uni-modal .uni-modal__bd { word-break: normal; overflow-wrap: break-word; color: $ink; }
uni-modal .uni-modal__title { font-weight: 800; }
uni-modal .uni-modal__btn { font-weight: 800; }
/* #endif */
/* 标题字体。disp 用于写死的界面文字；disp-dyn 用于局名、昵称等动态文字（字库更全，没加载到时整段用系统粗体，不会混排） */
.disp { font-family: 'ZujuDisplay', 'ZujuFull', 'PingFang SC', sans-serif; font-weight: 700; }
.disp-dyn { font-family: 'ZujuFull', 'PingFang SC', 'HarmonyOS Sans SC', 'MiSans', sans-serif; font-weight: 700; }
page {
  background: $bg;
  color: $text;
  font-size: 28rpx;
  font-family: -apple-system, 'PingFang SC', 'HarmonyOS Sans SC', 'MiSans', 'Helvetica Neue', sans-serif;
}
.card {
  background: $card;
  border-radius: 32rpx;
  padding: 32rpx;
  margin: 24rpx;
}
.muted { color: $muted; font-size: 24rpx; }
.price { color: $price; font-weight: 900; }
.num { font-family: 'DIN Alternate', 'DIN Condensed', 'Bahnschrift', -apple-system, sans-serif; font-weight: 700; }
.h-title { font-size: 40rpx; font-weight: 900; letter-spacing: -1rpx; }
/* 主按钮：黑色胶囊 */
.btn {
  font-family: 'ZujuDisplay', 'PingFang SC', sans-serif;
  background: $ink;
  color: $white;
  border-radius: 999rpx;
  font-weight: 700;
  font-size: 36rpx;
  letter-spacing: 1rpx;
  border: none;
  transition: transform .12s;
  &:active { transform: scale(.96); }
  &::after { border: none; }
  &[disabled] { background: #c9cad1 !important; color: $white !important; }
}
.btn-ghost {
  background: $white;
  color: $ink;
  border-radius: 999rpx;
  font-weight: 800;
  border: none;
  &::after { border: 4rpx solid $ink; border-radius: 999rpx * 2; }
}
/* 实心标签 */
.tag {
  display: inline-block;
  font-size: 22rpx;
  font-weight: 800;
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  background: $yellow;
  color: $ink;
  margin-right: 10rpx;
}
.row { display: flex; align-items: center; justify-content: space-between; }
.empty { text-align: center; color: $muted; padding: 120rpx 0; font-weight: 700; }
</style>

<style>
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
}
</style>
