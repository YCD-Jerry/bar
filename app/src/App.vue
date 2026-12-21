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
/* 全局样式：深色夜生活风格。UI 精修时可整体替换 */
page {
  background: $bg;
  color: $text;
  font-size: 28rpx;
  font-family: -apple-system, 'PingFang SC', 'Helvetica Neue', sans-serif;
}
.card {
  background: $card;
  border-radius: 20rpx;
  padding: 28rpx;
  margin: 24rpx;
}
.muted { color: $muted; font-size: 24rpx; }
.price { color: $accent; font-weight: 700; }
.btn {
  background: $accent;
  color: #1a1206;
  border-radius: 999rpx;
  font-weight: 700;
  font-size: 30rpx;
  &[disabled] { opacity: .4; }
}
.btn-ghost {
  background: transparent;
  color: $text;
  border: 1px solid $line;
  border-radius: 999rpx;
}
.tag {
  display: inline-block;
  font-size: 20rpx;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  background: rgba(245, 184, 65, .12);
  color: $accent;
  margin-right: 10rpx;
}
.row { display: flex; align-items: center; justify-content: space-between; }
.empty { text-align: center; color: $muted; padding: 120rpx 0; }
</style>
