# 插画、图标和字体

## 插画

所有插画都是 `app/scripts/gen-art.mjs` 用代码画的 SVG，没有外部素材，也就没有版权问题。不要手改 `app/src/static/art/` 里的文件，下次生成会被覆盖。

### 画法

- 纯色块面，**不描边**。黑线只用在五官、虚线这类细节上。
- 每个形体三层：主色、右下一层暗面、左上一处白色高光。用 `solid(形状, 主色, 暗色)` 和 `gloss(x, y)`。
- 所有角色共用 `face()` 的眼睛和嘴，这是它们看起来像一家人的原因。不要另画一套脸。
- 表情有 `smile` `laugh` `wow` `smirk` `flat` `grin` `wave` `tongue` `zen`。
- 眼睛会自动眨，每个角色错开时间。
- 造型要在 90rpx（手机上约 47px）时还认得出来。认不出就减细节，加大轮廓差异。

### 加一个角色

1. 在 `gen-art.mjs` 的 `M` 里加一项，画布 200×200，照 `lemon` 写：

   ```js
   lime: (f = {}) => `${solid(el('circle', 'cx="100" cy="104" r="74"'), '#8fd12e', '#5f9c14')}${gloss(60, 74)}${face(98, 104, { mood: 'smile', ...f })}`,
   ```

2. 在 `app/src/utils/mates.ts` 的 `MATES` **末尾**加 `{ key, name, bg }`。`bg` 从七种饱和色里选，和角色主色要有反差。
3. 角色按 `id % 总数` 分配，所以总数一变，几乎所有用户的头像都会换。上线后要加角色，先改分配方式，或者只把新角色用在插画里、不放进 `MATES`。

游戏插画用 240×240，名字是 `game-<id>`；图标用 48×48，名字是 `i-<name>`，单色实心。

### 生成

```bash
cd app && npm run art      # 底部导航要转成 PNG，需要 Chrome；不叫 google-chrome 时用 CHROME=路径 指定
```

生成后看一眼 `git diff --stat`，没打算改的图不该变。在脚本中间插入新图会让后面的图重新编号，内容有差异但画面不变；新图尽量加在同类的末尾。

酒鬼地图的底图、地标和店铺插画在 `app/scripts/gen-map.mjs`，位置必须对上真实路网，规则见 `docs/DESIGN.md` 的“酒鬼地图”。

## 海报、分享图、小红书封面

用同一套角色 SVG、色板和标题字体：一种饱和色铺满，一句超大的话，一到三个角色从边缘探进来。可以让“你”的位子空着。不放酒瓶照片、灯光、人群照片。

## 标题字体

抖音美好体，SIL OFL 1.1，可商用、可内嵌、可裁剪。来源和许可见 `app/scripts/font/README.md`。

- `app/src/styles/font.scss`：只含界面用到的字，内嵌进样式，小程序也能用。
- `app/src/static/h5/zuju-full.woff2`：常用汉字全字库，给动态文字用。网页直接用；小程序和 APP 要把它传到自己的 CDN，再配 `VITE_FONT_URL`，没配时用系统粗体。

两个文件都是生成的，不手改。合并冲突时重新生成，不要手工合并。

加了界面文字后重新生成：

```bash
mkdir -p /tmp/zuju-font && cd /tmp/zuju-font
npm pack @chinese-fonts/dymh && tar xzf chinese-fonts-dymh-*.tgz
python3 -m venv venv && venv/bin/pip install fonttools brotli

cd <仓库>/app
PATH=/tmp/zuju-font/venv/bin:$PATH FONT_SRC=/tmp/zuju-font/package/dist/DouyinSansBold npm run font
```

输出末尾的 `missing` 是字体里本来就没有的字。目前只有两种横线符号 `−` 和 `–`，属于正常。出现别的字，就换个说法。
