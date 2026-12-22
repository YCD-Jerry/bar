<template>
  <!-- 拖、双指缩放、松手滑行。内置 movable-view 缩放时绕元素中心，不绕手指，所以自己写 -->
  <!-- #ifdef H5 -->
  <view class="stage" @touchstart="start" @touchmove.stop.prevent="move" @touchend="end" @touchcancel="end" @mousedown="mouse" @wheel.prevent="wheel">
    <view class="inner" :style="style"><slot /></view>
  </view>
  <!-- #endif -->
  <!-- #ifndef H5 -->
  <view class="stage" @touchstart="start" @touchmove.stop.prevent="move" @touchend="end" @touchcancel="end">
    <view class="inner" :style="style"><slot /></view>
  </view>
  <!-- #endif -->
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{
  /** 内容和窗口的尺寸，px */
  w: number; h: number; vw: number; vh: number;
  min: number; max: number;
  /** 视野中心：上下有东西盖着时不在正中间 */
  eye: { x: number; y: number };
}>();
const emit = defineEmits<{ rest: [] }>();

interface Spot { x: number; y: number; s: number }
const now = ref<Spot>({ x: 0, y: 0, s: 1 });
const ms = ref(0);
const style = computed(() => ({
  width: `${props.w}px`, height: `${props.h}px`,
  transform: `translate(${now.value.x}px, ${now.value.y}px) scale(${now.value.s})`,
  transition: ms.value ? `transform ${ms.value}ms cubic-bezier(.215, .61, .355, 1)` : 'none',
}));

const fit = ({ x, y, s }: Spot): Spot => {
  const z = Math.min(props.max, Math.max(props.min, s));
  return { s: z, x: Math.min(0, Math.max(props.vw - props.w * z, x)), y: Math.min(0, Math.max(props.vh - props.h * z, y)) };
};
let from: Spot = now.value;
let t0 = 0;
function glide(to: Spot, time: number) {
  from = here();
  t0 = Date.now();
  ms.value = time;
  now.value = fit(to);
}
/** 滑行途中被按住时，算出它此刻真正在哪（过渡曲线就是 easeOutCubic） */
function here(): Spot {
  const t = ms.value ? Math.min(1, (Date.now() - t0) / ms.value) : 1;
  const e = 1 - (1 - t) ** 3, b = now.value;
  return { x: from.x + (b.x - from.x) * e, y: from.y + (b.y - from.y) * e, s: from.s + (b.s - from.s) * e };
}
function hold() {
  const at = here();
  ms.value = 0;
  now.value = from = at;
}

type Pt = { x: number; y: number };
let last: Pt[] = [];
let moved = 0;
let trail: (Pt & { t: number })[] = [];
const points = (e: any): Pt[] => Array.from(e.touches as any[]).slice(0, 2).map((t) => ({ x: t.clientX ?? t.pageX, y: t.clientY ?? t.pageY }));
const mid = (p: Pt[]) => (p.length > 1 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : p[0]);
const gap = (p: Pt[]) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;

function begin(p: Pt[]) {
  hold();
  last = p;
  moved = 0;
  trail = [];
}
function drag(p: Pt[]) {
  if (p.length !== last.length) { last = p; return; }
  const a = mid(last), b = mid(p), c = now.value;
  const s = Math.min(props.max, Math.max(props.min, p.length > 1 ? (c.s * gap(p)) / gap(last) : c.s));
  moved += Math.hypot(b.x - a.x, b.y - a.y) + Math.abs(s - c.s) * 100;
  now.value = from = fit({ s, x: b.x - ((a.x - c.x) * s) / c.s, y: b.y - ((a.y - c.y) * s) / c.s });
  last = p;
  trail = [...trail.slice(-4), { ...b, t: Date.now() }];
}
function drop() {
  const a = trail[0], b = trail[trail.length - 1], c = now.value;
  if (last.length === 1 && a && b.t - a.t > 8 && Date.now() - b.t < 60) {
    const k = 260 / (b.t - a.t);
    glide({ s: c.s, x: c.x + (b.x - a.x) * k, y: c.y + (b.y - a.y) * k }, 620);
  }
  last = [];
  if (moved > 6) emit('rest');
}
const start = (e: any) => begin(points(e));
const move = (e: any) => drag(points(e));
const end = (e: any) => { const left = e.touches?.length ? points(e) : []; if (left.length) { last = left; trail = []; } else drop(); };

// #ifdef H5
function mouse(e: MouseEvent) {
  begin([{ x: e.clientX, y: e.clientY }]);
  const on = (m: MouseEvent) => drag([{ x: m.clientX, y: m.clientY }]);
  const off = () => { window.removeEventListener('mousemove', on); window.removeEventListener('mouseup', off); drop(); };
  window.addEventListener('mousemove', on);
  window.addEventListener('mouseup', off);
  e.preventDefault();
}
function wheel(e: WheelEvent) {
  hold();
  const c = now.value, s = Math.min(props.max, Math.max(props.min, c.s * Math.exp(-e.deltaY * 0.0016)));
  now.value = from = fit({ s, x: e.clientX - ((e.clientX - c.x) * s) / c.s, y: e.clientY - ((e.clientY - c.y) * s) / c.s });
}
// #endif

/** 内容上的 (x, y) 移到视野中心 */
const fly = (x: number, y: number, s = now.value.s, time = 460) => glide({ s, x: props.eye.x - x * s, y: props.eye.y - y * s }, time);
/** 视野中心对着内容上的哪一点 */
const center = () => { const c = now.value; return { x: (props.eye.x - c.x) / c.s, y: (props.eye.y - c.y) / c.s }; };
const step = (f: number) => { const c = center(); fly(c.x, c.y, Math.min(props.max, Math.max(props.min, now.value.s * f)), 260); };
/** 刚拖过，这次点击不算 */
const dragged = () => moved > 6;
defineExpose({ fly, center, step, dragged });
</script>

<style lang="scss" scoped>
.stage { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: hidden; }
.inner { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
</style>
