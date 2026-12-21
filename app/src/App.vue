<script setup lang="ts">
import { onHide, onLaunch } from '@dcloudio/uni-app';
import { userStore } from '@/store/user';
import { flush, track } from '@/utils/track';

onLaunch(() => {
  userStore.load();
  track('app_launch');
});
// 切到后台时立即上报，避免丢数据
onHide(flush);
</script>

<style lang="scss">
/* 全局样式：明亮、粗字体、大色块。UI 精修时可整体替换 */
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
  background: $ink;
  color: $white;
  border-radius: 999rpx;
  font-weight: 900;
  font-size: 32rpx;
  border: none;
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
