// 试玩版外壳：npm run build:demo 之后自动跑，只改 dist/，不影响正式包。
// 手机打开：直接全屏进 App。电脑打开：把 App 装进一台手机模型里，能换机型，看刘海、灵动岛、小屏的样子。
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../dist/build/h5/', import.meta.url));

// 1. 让安全区可以被模拟：env(safe-area-inset-*) 换成先读 --sa-*，读不到再用真机的值
for (const f of readdirSync(`${dir}assets`)) {
  if (!/\.(js|css)$/.test(f)) continue;
  const src = readFileSync(`${dir}assets/${f}`, 'utf8');
  const out = src
    .replace(/(?<![\w,])env\(safe-area-inset-(top|bottom|left|right)\)/g, 'var(--sa-$1,env(safe-area-inset-$1))')
    .replace(/(\w+)\+"\(safe-area-inset-"\+(\w+)\+"\)"/g, '"var(--sa-"+$2+","+$1+"(safe-area-inset-"+$2+"))"')
    .replace(/\$\{(\w+)\}\(safe-area-inset-bottom\)/g, 'var(--sa-bottom,${$1}(safe-area-inset-bottom))');
  if (out !== src) writeFileSync(`${dir}assets/${f}`, out);
}

// 2. 拆成两页：app.html 是 App 本身，index.html 是外壳
const TITLE = '局序试玩版';
const html = readFileSync(`${dir}index.html`, 'utf8').replace(/<title>.*?<\/title>/, `<title>${TITLE}</title>\n    <meta name="claude:search" content="局序，酒吧拼座 App 试玩版：首页、报名流程、上海酒鬼地图和17 个酒桌小游戏，示例数据">`);
const boot = `<script>
      (function () { // 手机模型传进来的安全区和开孔
        var q = new URLSearchParams(location.search), r = document.documentElement.style;
        if (!q.has('top')) return;
        r.setProperty('--sa-top', q.get('top') + 'px'); r.setProperty('--sa-bottom', q.get('bottom') + 'px');
        r.setProperty('--sa-left', '0px'); r.setProperty('--sa-right', '0px');
        window.__CUTOUT__ = q.get('cutout');
        var s = document.createElement('style'); s.textContent = '::-webkit-scrollbar{display:none}html{scrollbar-width:none}'; document.head.append(s);
      })();
    </script>`;
writeFileSync(`${dir}app.html`, html.replace('<head>', `<head>\n    ${boot}`));

const tags = [];
const bare = html.replace(/\s*<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>|\s*<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, js, css) => { tags.push(js ? { js } : { css }); return ''; });

const shell = `<style id="shell-css">
      .sh { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; gap: 56px; background: #ffd400; color: #111114; font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif; }
      .sh h1 { margin: 0; font-size: 52px; line-height: 1.12; font-weight: 900; letter-spacing: -1px; }
      .sh p { margin: 14px 0 26px; max-width: 19em; font-size: 16px; line-height: 1.6; font-weight: 600; }
      .sh button { display: flex; justify-content: space-between; gap: 24px; width: 290px; margin: 0 0 8px; padding: 13px 22px; border: 0; border-radius: 99px; background: #fff; color: #111114; font: inherit; font-size: 16px; font-weight: 800; cursor: pointer; }
      .sh button small { font-size: 13px; font-weight: 600; opacity: .6; }
      .sh button.on { background: #111114; color: #fff; }
      .sh button:focus-visible { outline: 4px solid #2f5bff; outline-offset: 2px; }
      .sh-fit { flex: none; position: relative; }
      .sh-ph { position: absolute; left: 0; top: 0; transform-origin: 0 0; box-sizing: content-box; border: 11px solid #111114; background: #111114; }
      .sh-ph iframe { display: block; border: 0; background: #f4f5f7; }
      .sh-over { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
      .sh-bar { position: absolute; left: 0; right: 0; top: 0; display: flex; justify-content: space-between; align-items: center; box-sizing: border-box; font: 700 16px -apple-system, 'PingFang SC', sans-serif; color: #111114; }
      .sh-bar.light { color: #fff; }
      .sh-bat { width: 25px; height: 12px; border-radius: 4px; background: currentColor; }
      .sh-cut { position: absolute; background: #000; }
      .sh-home { position: absolute; left: 50%; bottom: 8px; width: 136px; height: 5px; margin-left: -68px; border-radius: 3px; background: #111114; }
      @media (max-width: 820px) { .sh { gap: 24px; } .sh h1 { font-size: 34px; } .sh button { width: 220px; } }
    </style>
    <script>
    (function () {
      var tags = ${JSON.stringify(tags)};
      function app() { tags.forEach(function (t) { var e = document.createElement(t.js ? 'script' : 'link'); if (t.js) { e.type = 'module'; e.src = t.js; } else { e.rel = 'stylesheet'; e.href = t.css; } document.head.append(e); }); }
      var side = Math.min(window.innerWidth, window.innerHeight);
      if (window.innerWidth < 640 || (matchMedia('(pointer: coarse)').matches && side < 640)) return app();
      // 名字、宽、高、状态栏、底部横条、开孔、机身圆角
      var P = [['灵动岛', 393, 852, 59, 34, 'island', 55, '6.1 寸 iPhone'], ['大屏灵动岛', 430, 932, 59, 34, 'island', 55, '6.7 寸 iPhone'], ['刘海', 390, 844, 47, 34, 'notch', 47, 'iPhone 13、14'], ['安卓挖孔', 360, 780, 32, 16, 'none', 34, '窄长屏'], ['小屏', 375, 667, 20, 0, 'none', 8, 'iPhone SE']];
      var CUT = { island: 'left:50%;top:11px;width:126px;height:37px;margin-left:-63px;border-radius:19px', notch: 'left:50%;top:0;width:162px;height:32px;margin-left:-81px;border-radius:0 0 20px 20px', hole: 'left:50%;top:9px;width:18px;height:18px;margin-left:-9px;border-radius:50%' };
      var root = document.createElement('div'); root.className = 'sh';
      root.innerHTML = '<div><h1>先在电脑上<br>拿手机玩</h1><p>右边是真实手机尺寸，刘海和灵动岛都按实际大小画。用手机打开这个链接，会直接全屏进去。</p><div class="sh-list"></div></div><div class="sh-fit"><div class="sh-ph"></div></div>';
      document.getElementById('app').replaceWith(root);
      var list = root.querySelector('.sh-list'), ph = root.querySelector('.sh-ph'), fit = root.querySelector('.sh-fit'), cur = 0, ok = false;
      function size() { var p = P[cur], s = Math.min(1, (window.innerHeight - 32) / (p[2] + 22), (window.innerWidth - 330) / (p[1] + 22)); ph.style.transform = 'scale(' + s + ')'; fit.style.width = (p[1] + 22) * s + 'px'; fit.style.height = (p[2] + 22) * s + 'px'; }
      function show(i) {
        cur = i; var p = P[i], old = ph.querySelector('iframe'), hash = '';
        try { hash = old ? old.contentWindow.location.hash : ''; } catch (e) {}
        ph.style.borderRadius = p[6] + 11 + 'px';
        var cut = p[5] === 'none' ? (p[3] > 24 ? CUT.hole : '') : CUT[p[5]];
        ph.innerHTML = '<iframe title="局序" width="' + p[1] + '" height="' + p[2] + '" style="border-radius:' + p[6] + 'px" src="app.html?top=' + p[3] + '&bottom=' + p[4] + '&cutout=' + p[5] + hash + '"></iframe><div class="sh-over" style="border-radius:' + p[6] + 'px"><div class="sh-bar" style="height:' + (p[5] === 'island' ? 59 : p[3]) + 'px;padding:0 ' + (p[5] === 'none' ? 18 : 34) + 'px;' + (p[3] < 24 ? 'font-size:12px' : '') + '"><span>21:30</span><i class="sh-bat"></i></div>' + (cut ? '<i class="sh-cut" style="' + cut + '"></i>' : '') + (p[4] > 20 ? '<i class="sh-home"></i>' : '') + '</div>';
        [].forEach.call(list.children, function (b, k) { b.className = k === i ? 'on' : ''; b.setAttribute('aria-pressed', k === i); }); size();
      }
      P.forEach(function (p, i) { var b = document.createElement('button'); b.innerHTML = p[0] + '<small>' + p[7] + '</small>'; b.onclick = function () { show(i); }; list.append(b); });
      // 状态栏黑字还是白字，跟 pages.json 里每页的设置一致；小游戏看当前底色，狼人杀白天黑夜会换
      setInterval(function () { try { var w = ph.querySelector('iframe').contentWindow, h = w.location.hash, g = [].slice.call(w.document.querySelectorAll('.mg-page')).pop(); ph.querySelector('.sh-bar').classList.toggle('light', /minigames/.test(h) ? !!g && w.getComputedStyle(g).color === 'rgb(255, 255, 255)' : /^(#\\/?|#\\/pages\\/index\\/.*|)$/.test(h)); } catch (e) {} }, 200);
      window.addEventListener('resize', size);
      window.addEventListener('message', function (e) { if (e.data === 'zuju-ready') ok = true; });
      show(0);
      // 有的浏览器不让页面里再套页面，那就直接进 App
      setTimeout(function () { if (ok) return; root.outerHTML = '<div id="app"></div>'; document.getElementById('shell-css').remove(); app(); }, 6000);
    })();
    </script>`;
writeFileSync(`${dir}app.html`, readFileSync(`${dir}app.html`, 'utf8').replace('</body>', `<script>var n = 0, t = setInterval(function () { if (document.querySelector('uni-page') || ++n > 100) { clearInterval(t); parent !== window && parent.postMessage('zuju-ready', '*'); } }, 60);</script>\n  </body>`));
writeFileSync(`${dir}index.html`, bare.replace('</body>', `${shell}\n  </body>`));
console.log('试玩版外壳好了');
