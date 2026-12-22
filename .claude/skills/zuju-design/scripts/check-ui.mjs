// 检查用户端界面：标题字库缺字、系统 emoji、引用了不存在的插画。只依赖 Node。
// 用法：在仓库任意目录运行 node .claude/skills/zuju-design/scripts/check-ui.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const SRC = join(ROOT, 'app/src');
// 字体里本来就没有的字，见 references/art.md
const KNOWN_MISSING = new Set('−–');

/** 读出 WOFF 字体覆盖的全部字符编码（cmap 格式 4 和 12）。 */
function coverage(woff) {
  const tables = woff.readUInt16BE(12);
  for (let i = 0; i < tables; i++) {
    const e = 44 + i * 20;
    if (woff.toString('latin1', e, e + 4) !== 'cmap') continue;
    const [offset, packed, size] = [4, 8, 12].map((d) => woff.readUInt32BE(e + d));
    const raw = woff.subarray(offset, offset + packed);
    return readCmap(packed < size ? inflateSync(raw) : raw);
  }
  throw new Error('字体里没有 cmap 表');
}
function readCmap(t) {
  const out = new Set();
  for (let i = 0; i < t.readUInt16BE(2); i++) {
    const s = t.readUInt32BE(4 + i * 8 + 4);
    const format = t.readUInt16BE(s);
    if (format === 4) {
      const seg = t.readUInt16BE(s + 6);
      for (let k = 0; k < seg; k += 2) {
        const end = t.readUInt16BE(s + 14 + k);
        const start = t.readUInt16BE(s + 16 + seg + k);
        for (let c = start; c <= end && c !== 0xffff; c++) out.add(c);
      }
    } else if (format === 12) {
      for (let g = 0; g < t.readUInt32BE(s + 12); g++) {
        const at = s + 16 + g * 12;
        for (let c = t.readUInt32BE(at); c <= t.readUInt32BE(at + 4); c++) out.add(c);
      }
    }
  }
  return out;
}

const fontPath = join(SRC, 'styles/font.scss');
if (!existsSync(fontPath)) {
  console.error('找不到 app/src/styles/font.scss：当前分支还没有这套设计。');
  process.exit(2);
}
const have = coverage(Buffer.from(readFileSync(fontPath, 'utf8').match(/base64,([^)']+)/)[1], 'base64'));

const problems = [];
for (const name of readdirSync(SRC, { recursive: true })) {
  // 演示数据是动态文字，用全字库，不查
  if (!/\.(vue|ts|js|json)$/.test(name) || name.includes('demo')) continue;
  const file = join(SRC, name);
  const where = relative(ROOT, file);
  // 去注释的规则和 app/scripts/gen-font.py 一致
  const text = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(?<!:)\/\/[^\n]*/g, '');

  const emoji = new Set(text.match(/\p{Extended_Pictographic}/gu));
  emoji.delete('©'); // 地图数据署名要用
  // 表情猜词的题目本身就是表情，交给系统字体显示，只查文字
  if (name.endsWith('quiz-bank.js')) emoji.clear();
  if (emoji.size) problems.push(`${where}：有 emoji ${[...emoji].join(' ')}，换成 static/art 里的插画或图标`);

  const missing = new Set([...text].filter((c) => c.codePointAt(0) > 0x7f && !have.has(c.codePointAt(0)) && !KNOWN_MISSING.has(c) && !/[\p{Extended_Pictographic}\u200d\u20e3\ufe0f]/u.test(c)));
  if (missing.size) problems.push(`${where}：标题字库缺字 ${[...missing].join('')}，重新生成字体`);

  for (const [, art] of text.matchAll(/\/static\/art\/([\w-]+\.svg)/g))
    if (!existsSync(join(SRC, 'static/art', art))) problems.push(`${where}：插画不存在 ${art}`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('通过：没有缺字、emoji 或失效的插画引用。');
