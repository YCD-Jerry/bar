import { project } from './map-projection.ts';

export interface MapBar {
  key: string;
  /** 和后台酒吧名对上时，会显示在招人的局并能点进酒吧页 */
  name: string;
  district: string;
  address: string;
  blurb: string;
  openHours?: string;
  art: string;
  /** 真实位置，WGS-84。交给高德、腾讯地图前要转成 GCJ-02 */
  lng: number;
  lat: number;
  /** 插画底边中点（画面坐标）和宽度，插画高是宽的 1.1 倍 */
  x: number;
  y: number;
  w: number;
}

type Row = [key: string, name: string, district: string, address: string, blurb: string, openHours: string, lng: number, lat: number, dx: number, dy: number, w: number];

/**
 * 地图上的店，只收夜店和酒吧，不收 KTV。
 * 店铺信息来自公开网页（2026-12-22 查），上线前要跟店里核对。
 * dx、dy 是插画离真实位置挪开多少，店挨得近时才用。加店：在 gen-map.mjs 画一张 bar-<key>，再在这里加一行。
 */
const ROWS: Row[] = [
  ['ins', 'INS新乐园', '黄浦', '雁荡路109号，复兴公园内', '公园里一整栋楼，六层都能玩。', '', 121.4657, 31.21977, -18, 36, 250],
  ['max', 'MAX', '黄浦', '淮海中路98号2楼，近西藏中路', '天天开到早上六点。', '21:30–06:00', 121.4746, 31.2273, 84, 60, 118],
  ['mass', 'MASS', '黄浦', '淮海中路138号101室，近普安路', '在上海广场楼下，出门就是淮海路。', '19:00–04:00', 121.4737, 31.2272, -44, 118, 118],
  ['orii', 'ORII CLUB', '黄浦', '淮海中路566号2楼', '离 INS 两条街，跑场顺路。', '17:00–06:00', 121.46344, 31.22262, -56, -14, 118],
  ['kev', 'KEV', '黄浦', '中山东一路18号，外滩18号7楼', '站在外滩老楼顶上看江。', '', 121.48503, 31.24034, -70, 6, 118],
  ['dome', 'The Dome', '黄浦', '延安东路1号5楼，近外滩', '玻璃穹顶底下看外滩。', '', 121.4873, 31.2350, -4, 96, 112],
  ['rong', 'RONG', '静安', '巨鹿路758号1幢202，近富民路', '一进门先占沙发。', '17:00–02:00', 121.4470, 31.2223, -60, 26, 118],
  ['baron', 'Le Baron', '静安', '富民路291号2楼，近长乐路', '周三到周日才开门。', '周三到周日 22:00–04:30', 121.4479, 31.2192, -64, 50, 118],
  ['heim', 'Heim', '静安', '长乐路462号M101，近陕西南路', '也叫长乐桑拿舞池，周末跳舞。', '', 121.4535, 31.2225, 0, -10, 112],
  ['nice', 'NICE CLUB', '静安', '万航渡路888号开开大厦', '中山公园这一头就数它热闹。', '17:00–06:00', 121.42447, 31.22987, 0, -8, 118],
  ['candy', 'Candyshop', '徐汇', '汾阳路1号侧门，近淮海中路', '找侧门进。', '周日到周四 19:00–02:00，周五周六到 04:00', 121.45147, 31.21703, 10, -12, 112],
];

export const MAP_BARS: MapBar[] = ROWS.map(([key, name, district, address, blurb, openHours, lng, lat, dx, dy, w]) => {
  const [x, y] = project(lng, lat);
  return { key, name, district, address, blurb, openHours: openHours || undefined, art: `bar-${key}`, lng, lat, x: x + dx, y: y + dy, w };
});
