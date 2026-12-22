// 三套并排的一张总览图。node overview.mjs <画板目录> <输出.png>
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const [DIR, OUT] = process.argv.slice(2);
const part = (f) => fs.readFileSync(`${DIR}/${f}`, 'utf8');
const css = part('Main.dc.html').match(/<style>([\s\S]*?)<\/style>/)[1];
const body = (f, z) => `<div style="zoom:${z};border-radius:44px;overflow:hidden">${part(f).match(/<\/helmet>([\s\S]*?)<\/x-dc>/)[1]}</div>`;
const col = (k) => `<div style="display:flex;flex-direction:column;gap:20px">${body(k === 'A' ? 'Main.dc.html' : `${k}-cover.dc.html`, 0.5)}<div style="display:flex;gap:20px">${['home', 'party'].map((n) => body(`${k}-${n}.dc.html`, 290 / 390)).join('')}</div></div>`;
fs.writeFileSync(`${DIR}/overview.html`, `<meta charset="utf-8"><style>${css}body{background:#fff}</style><div style="display:flex;gap:44px;padding:40px">${['A', 'B', 'C'].map((k) => `<div><div style="font:700 44px Zuju;margin-bottom:18px;color:#111114">${{ A: 'A 脸红', B: 'B 留座', C: 'C 瓶盖' }[k]}</div>${col(k)}</div>`).join('')}</div>`);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1968, height: 1220 }, deviceScaleFactor: 1.5 });
await p.goto(`file://${DIR}/overview.html`); await p.waitForTimeout(900);
await p.screenshot({ path: OUT }); await b.close();
