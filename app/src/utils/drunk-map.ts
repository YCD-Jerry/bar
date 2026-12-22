/**
 * 酒鬼地图上的店。画在 static/art/map.svg 上，坐标是画面坐标（1400×1620），不是经纬度。
 * 店铺信息来自公开网页（2026-12-22 查），上线前要跟店里核对。加店：画一张 bar-*.svg，再在这里加一项。
 */
export const MAP_W = 1400;
export const MAP_H = 1620;

export interface MapBar {
  key: string;
  /** 和后台酒吧名对上时，会显示在招人的局并能点进酒吧页 */
  name: string;
  district: string;
  address: string;
  blurb: string;
  openHours?: string;
  art: string;
  /** 底边中点 */
  x: number;
  y: number;
  /** 插画宽，高按 350:380 算 */
  w: number;
}

export const MAP_BARS: MapBar[] = [
  { key: 'ins', name: 'INS新乐园', district: '黄浦', address: '雁荡路109号，复兴公园内', blurb: '公园里的一整栋楼，六层都能玩。', art: 'bar-ins', x: 690, y: 1112, w: 250 },
  { key: 'rong', name: 'RONG', district: '静安', address: '巨鹿路758号1幢202，近富民路', blurb: '坐沙发、开包厢、唱歌都行。', openHours: '17:00–02:00', art: 'bar-rong', x: 420, y: 966, w: 230 },
];

/** 地名：[文字, x, y, 旋转角度] */
export const MAP_LABELS: [string, number, number, number?][] = [
  ['静安寺', 240, 732], ['人民广场', 660, 624], ['外滩', 836, 630], ['豫园', 800, 896], ['新天地', 884, 1130], ['武康大楼', 156, 1288],
  ['陆家嘴', 1300, 760], ['苏州河', 300, 444], ['黄浦江', 1016, 960, 58], ['巨鹿路', 210, 850], ['淮海中路', 230, 1006],
];
