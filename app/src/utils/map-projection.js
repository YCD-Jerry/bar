/**
 * 酒鬼地图的投影：真实经纬度（WGS-84）→ 画面坐标。
 * 像地铁图那样把酒吧最密的淮海路一带放大、外围收紧。横竖两个方向各自单调变换，
 * 所以谁在谁的东边、哪条路和哪条路相交，都和真实上海一致，只有距离会伸缩。
 * 画图脚本 scripts/gen-map.mjs 和页面共用这一份，路、河、地标、酒吧不会对不上。
 */
export const MAP_W = 2400;

const WEST = 121.4175, EAST = 121.5145, SOUTH = 31.1845, NORTH = 31.2505;
const KX = 95.2, KY = 110.574; // 每度多少公里
const FOCUS = { lng: 121.4655, lat: 31.2225, gain: 0.75, spanX: 1.9, spanY: 1.35 };

/** @param {number} lng */
const fx = (lng) => (lng - WEST) * KX + FOCUS.gain * FOCUS.spanX * Math.tanh(((lng - FOCUS.lng) * KX) / FOCUS.spanX);
/** @param {number} lat */
const fy = (lat) => (NORTH - lat) * KY + FOCUS.gain * FOCUS.spanY * Math.tanh(((FOCUS.lat - lat) * KY) / FOCUS.spanY);
const unit = MAP_W / (fx(EAST) - fx(WEST));

export const MAP_H = Math.round((fy(SOUTH) - fy(NORTH)) * unit);
/**
 * @param {number} lng
 * @param {number} lat
 * @returns {[number, number]}
 */
export const project = (lng, lat) => [(fx(lng) - fx(WEST)) * unit, (fy(lat) - fy(NORTH)) * unit];
