/**
 * 只用于网页：电脑上没有手指，横着滑的列表用鼠标按住拖。手机上还是系统自己的滑动，不受影响。
 * 拖动过就不算点击，免得松手时误选。
 */
let box: HTMLElement | null = null;
let startX = 0;
let startLeft = 0;
let moved = false;

const scrollable = (from: EventTarget | null) => {
  for (let el = from as HTMLElement | null; el; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return el;
  }
  return null;
};

window.addEventListener('pointerdown', (e) => {
  moved = false;
  box = e.pointerType === 'mouse' && e.button === 0 ? scrollable(e.target) : null;
  if (!box) return;
  startX = e.clientX;
  startLeft = box.scrollLeft;
});
window.addEventListener('pointermove', (e) => {
  if (!box) return;
  const dx = e.clientX - startX;
  if (Math.abs(dx) > 5) moved = true;
  if (moved) box.scrollLeft = startLeft - dx;
});
const release = () => (box = null);
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
window.addEventListener('blur', release);
window.addEventListener(
  'click',
  (e) => {
    if (!moved) return;
    moved = false;
    e.stopPropagation();
    e.preventDefault();
  },
  true,
);

export {};
