// 酒鬼地图：位置必须和真实上海一致。
const test = require('node:test');
const assert = require('node:assert');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const data = JSON.parse(readFileSync(path.join(__dirname, '../scripts/map-data/shanghai.json'), 'utf8'));
const load = async () => ({ ...(await import('../src/utils/map-projection.js')), ...(await import('../src/utils/drunk-map.ts')) });

test('投影不会颠倒东西南北', async () => {
  const { project, MAP_W, MAP_H } = await load();
  const [w, s, e, n] = data.box;
  let last = [-1, MAP_H + 1];
  for (let i = 0; i <= 200; i++) {
    const p = project(w + ((e - w) * i) / 200, s + ((n - s) * i) / 200);
    assert.ok(p[0] > last[0] && p[1] < last[1]);
    last = p;
  }
  assert.ok(Math.abs(last[0] - MAP_W) < 1 && Math.abs(last[1]) < 1);
});

test('每家店都落在地址写的那条路旁边', async () => {
  const { MAP_BARS } = await load();
  const metres = ([x, y]) => [x * 95200, y * 110574];
  for (const b of MAP_BARS) {
    const road = /^(.+?路)/.exec(b.address)[1];
    const p = metres([b.lng, b.lat]);
    let best = Infinity;
    for (const [, name, pts] of data.roads) {
      if (!name.startsWith(road.replace('延安东路', '延安')) && name !== road) continue;
      for (let i = 1; i < pts.length; i++) {
        const [a, c] = [metres(pts[i - 1]), metres(pts[i])], d = [c[0] - a[0], c[1] - a[1]];
        const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
        best = Math.min(best, Math.hypot(a[0] + d[0] * t - p[0], a[1] + d[1] * t - p[1]));
      }
    }
    if (process.env.SHOW) console.log(b.name, road, Math.round(best), '米');
    assert.ok(best < 130, `${b.name} 离${road}有 ${Math.round(best)} 米`);
  }
});
