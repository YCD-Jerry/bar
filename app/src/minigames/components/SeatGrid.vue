<template>
  <!-- 一桌人的座位，点人用。marks 是头像下面的字，不传就写酒搭子的名字；open 亮身份，tray 是放在白色弹层里。 -->
  <view class="seats" :class="{ tray }">
    <view v-for="(p, i) in players" :key="i" class="seat" :class="{ on: picked.includes(i), out: !p.alive, off: !open && !can(i), wolf: open && isWolf(p.role) }" @click="can(i) && $emit('pick', i)">
      <text class="no">{{ i + 1 }}</text>
      <image class="seat-i" :src="open ? `/static/art/role-${p.role}.svg` : mateSrc(i)" mode="aspectFit" />
      <text class="seat-t">{{ marks[i] || (open ? roleName(p.role) : t(mateAt(i).name)) }}</text>
      <image v-if="sheriff === i" class="star" src="/static/art/badge.svg" mode="aspectFit" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { mateAt, mateSrc } from '@/utils/mates';
import { isWolf } from '../core/index.js';
import { content } from '../content-pick.js';

type Role = keyof ReturnType<typeof content>['WOLF_ROLES'];
withDefaults(
  defineProps<{ players: { role: Role; alive: boolean }[]; picked?: number[]; can?: (seat: number) => boolean; marks?: Record<number, string>; open?: boolean; tray?: boolean; sheriff?: number | null }>(),
  { picked: () => [], can: () => false, marks: () => ({}), open: false, tray: false, sheriff: null },
);
defineEmits<{ pick: [seat: number] }>();
const roleName = (r: Role) => content().WOLF_ROLES[r].name;
</script>

<style lang="scss" scoped>
.seats { display: flex; flex-wrap: wrap; justify-content: center; width: 690rpx; }
.seat { position: relative; width: 156rpx; height: 178rpx; margin: 7rpx 8rpx; box-sizing: border-box; padding-top: 14rpx; border-radius: 40rpx; background: #fff; color: #111114; display: flex; flex-direction: column; align-items: center; transition: transform .12s; }
.seat:active { transform: scale(.95); }
.seat.off { .seat-i { opacity: .55; } }
.seat.out { background: rgba(255, 255, 255, .3); .seat-i { opacity: .3; } }
.seat.on { background: #111114; color: #fff; transform: scale(1.05); .seat-i { opacity: 1; } .no { background: #fff; color: #111114; } }
.seat.wolf { background: #111114; color: #fff; .seat-i { opacity: 1; } .no { background: #fff; color: #111114; } }
/* 弹层是白底，座位换成灰的 */
.tray { margin: 0 -14rpx; .seat:not(.on):not(.wolf) { background: #eef0f4; } .seat.out:not(.on):not(.wolf) { background: #f7f8fa; } }
.seat.wolf.out .seat-i { opacity: .4; }
.seat-i { width: 108rpx; height: 108rpx; }
.seat-t { max-width: 150rpx; margin-top: 4rpx; font-size: 25rpx; font-weight: 700; white-space: nowrap; overflow: hidden; }
.no { position: absolute; z-index: 1; left: 8rpx; top: 8rpx; min-width: 40rpx; height: 40rpx; box-sizing: border-box; padding: 0 6rpx; border-radius: 20rpx; background: #111114; color: #fff; font-size: 24rpx; line-height: 40rpx; font-weight: 800; text-align: center; }
.star { position: absolute; right: -6rpx; top: -8rpx; width: 58rpx; height: 58rpx; }
</style>
