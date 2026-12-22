// 给演示版截图。先 cd app && npm run build:demo，并装有 playwright。
// 用法：node shots.mjs <输出目录> <页面路径>...   例：node shots.mjs /tmp/shots pages/index/index "pages/party/detail?id=5"
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../../../../app/dist/build/h5/', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const [outArg, ...pages] = process.argv.slice(2);
if (!outArg || !pages.length) {
  console.error('用法：node shots.mjs <输出目录> <页面路径>...');
  process.exit(2);
}
if (!existsSync(join(DIST, 'index.html'))) {
  console.error('没有演示版，先运行：cd app && npm run build:demo');
  process.exit(2);
}
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('没有 playwright，先安装：npm i -g playwright && npx playwright install chromium（并设 NODE_PATH=$(npm root -g)）');
  process.exit(2);
}

const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const server = createServer((req, res) => {
  let file = join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html');
  res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
  createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await Promise.all(pages.map(async (path) => {
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error(`${path} 报错：${e.message}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/#/${path}`);
  await page.waitForTimeout(3000); // 等字体和入场动画结束
  const file = join(out, `${path.replace(/[^\w-]+/g, '_')}.png`);
  await page.screenshot({ path: file });
  console.log(file);
}));
await browser.close();
server.close();
