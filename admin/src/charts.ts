import * as echarts from 'echarts';

const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

/** ECharts 主题：细线、平涂色、浅网格 */
function zujuTheme() {
  const mute = css('--mute');
  return {
    color: [css('--blue'), css('--red'), css('--green'), css('--yellow'), css('--pink'), css('--purple')],
    backgroundColor: 'transparent',
    textStyle: { color: mute, fontFamily: css('--font-body') },
    legend: { textStyle: { color: css('--ink-2'), fontWeight: 700 }, icon: 'circle', itemWidth: 10, itemHeight: 10 },
    tooltip: { backgroundColor: css('--ink'), borderWidth: 0, textStyle: { color: '#fff' }, extraCssText: 'border-radius:14px;' },
    categoryAxis: { axisLine: { lineStyle: { color: css('--line'), width: 2 } }, axisTick: { show: false }, axisLabel: { color: css('--ink-2'), fontWeight: 700 }, splitLine: { show: false } },
    valueAxis: { axisLine: { show: false }, axisLabel: { color: mute }, splitLine: { lineStyle: { color: css('--line') } } },
    line: { symbol: 'circle', symbolSize: 8, lineStyle: { width: 3 } },
    bar: { itemStyle: { borderRadius: [4, 4, 0, 0] } },
  };
}

let registered = false;
export function initChart(el: HTMLElement) {
  if (!registered) {
    echarts.registerTheme('zuju', zujuTheme());
    registered = true;
  }
  return echarts.getInstanceByDom(el) ?? echarts.init(el, 'zuju');
}
export const cssVar = css;
