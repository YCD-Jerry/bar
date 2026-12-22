// 双语：写了中文就得有英文，而且不能有绕过 t() 直接显示的中文。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EN } from '../src/locale/en.ts';
import * as zh from '../src/minigames/content.js';
import * as en from '../src/minigames/content.en.js';
import { GAMES, RANKED_GAMES } from '../src/utils/minigame-catalog.js';
import { MAP_BARS, MAP_STOPS } from '../src/utils/drunk-map.ts';

const SRC = new URL('../src/', import.meta.url).pathname;
const HAN = /[\u4e00-\u9fff]/;
const ALL = { ...EN, ...en.EN_UI };
const code = readdirSync(SRC, { recursive: true }).filter((f) => /\.(vue|ts)$/.test(f) && !/^locale|demo\.ts/.test(f)).map((f) => ({
  f, s: readFileSync(join(SRC, f), 'utf8').replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(?<!:)\/\/[^\n]*/g, ''),
}));

test('代码里每句中文都有英文', () => {
  const missing = [];
  for (const { f, s } of code) for (const [, a, b, c] of s.matchAll(/'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g)) for (const x of [a, c ?? b]) {
    // 模板属性里还套着一层引号，外层交给内层去查
    if (x && HAN.test(x) && !/['`]/.test(x) && !(x in ALL)) missing.push(`${f}: ${x}`);
  }
  const allow = /format\.ts: ([日一二三四五六]$|\$\{d\.getMonth)|上海市|settings\.vue: (中文|干杯|说中文了)|drunk-map\.ts/;
  assert.deepEqual(missing.filter((m) => !allow.test(m)), []);
});

test('模板里没有直接写死的中文', () => {
  const bare = code.filter(({ f }) => f.endsWith('.vue')).flatMap(({ f, s }) => {
    const tpl = s.slice(0, s.lastIndexOf('</template>')).replace(/\{\{[\s\S]*?\}\}/g, '');
    return [...tpl.matchAll(/>([^<>]*)</g), ...tpl.matchAll(/\s(?:title|placeholder|label)="([^"]*)"/g)].map((m) => m[1].trim()).filter((x) => HAN.test(x)).map((x) => `${f}: ${x}`);
  });
  assert.deepEqual(bare, []);
});

test('游戏目录、地图店铺和地名都有英文', () => {
  const words = [...GAMES, ...RANKED_GAMES].flatMap((g) => [g.name, g.players, g.blurb]);
  for (const b of MAP_BARS) words.push(b.name, b.district, b.address, b.blurb, b.openHours ?? '');
  words.push(...MAP_STOPS.map((s) => s.name));
  assert.deepEqual(words.filter((w) => HAN.test(w) && !(w in ALL)), []);
});

test('英文里没有中文、没有标题字体缺的符号，占位符和中文对得上', () => {
  for (const [k, v] of Object.entries(ALL)) {
    const vars = [...k.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    const out = typeof v === 'function' ? v(Object.fromEntries(vars.map((x) => [x, 2]))) : v;
    assert.ok(out && !HAN.test(out) && !/[‘’“”—，。]/.test(out), `${k} → ${out}`);
    if (typeof v === 'string') for (const [, x] of v.matchAll(/\{(\w+)\}/g)) assert.ok(vars.includes(x), `${k} 多了 {${x}}`);
  }
});

test('英文题库和中文题库结构一样', () => {
  const shape = (x) => (Array.isArray(x) ? (x.length ? [shape(x[0])] : []) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])) : typeof x);
  for (const k of Object.keys(zh)) assert.deepEqual(shape(en[k]), shape(zh[k]), k);
  assert.ok(!HAN.test(JSON.stringify({ ...en, EN_UI: 0 })));
  for (const { trigger, decoys } of en.GRAB_SETS) assert.ok(!decoys.includes(trigger) && !en.GRAB_FILLERS.includes(trigger));
});
