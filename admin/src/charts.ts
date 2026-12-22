import * as echarts from 'echarts';

const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

/** ECharts「Matchday」主题：平涂高饱和色、粗线、无发光 */
function matchdayTheme() {
  const mute = css('--mute');
  return {
    color: [css('--blue'), css('--red'), css('--green'), css('--yellow'), css('--pink'), css('--purple')],
    backgroundColor: 'transparent',
    textStyle: { color: mute, fontFamily: css('--font-body') },
    legend: { textStyle: { color: css('--ink-2'), fontWeight: 700 }, icon: 'circle', itemWidth: 10, itemHeight: 10 },
    tooltip: { backgroundColor: css('--ink'), borderWidth: 0, textStyle: { color: '#fff' }, extraCssText: 'border-radius:14px;' },
    categoryAxis: { axisLine: { lineStyle: { color: css('--ink'), width: 2 } }, axisTick: { show: false }, axisLabel: { color: css('--ink-2'), fontWeight: 700 }, splitLine: { show: false } },
    valueAxis: { axisLine: { show: false }, axisLabel: { color: mute }, splitLine: { lineStyle: { color: css('--line') } } },
    line: { symbol: 'circle', symbolSize: 9, lineStyle: { width: 4 } },
    bar: { itemStyle: { borderRadius: [10, 10, 10, 10] } },
  };
}

let registered = false;
export function initChart(el: HTMLElement) {
  if (!registered) {
    echarts.registerTheme('matchday', matchdayTheme());
    registered = true;
  }
  return echarts.getInstanceByDom(el) ?? echarts.init(el, 'matchday');
}
export const cssVar = css;
