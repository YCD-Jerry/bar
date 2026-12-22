# 局序的专属设计语言：三个方向

风格不变（平涂、粗字、酒搭子、圆桌），只加三样归我们的东西：一对颜色、一个符号、一个吉祥物。

| | 颜色 | 符号 | 吉祥物（暂名） |
|---|---|---|---|
| A 脸红 | 脸蛋红 `#FF6A55` + 酒瓶绿 `#0C3F31` | 两团脸蛋 | 阿序，人越多脸越红 |
| B 留座 | 葡萄紫 `#5B2BE0` + 青提绿 `#C9F24B` | 空凳子 | 凳仔，会走路的凳子 |
| C 瓶盖 | 汽水蓝 `#2233FF` + 冰粉 `#FFB0D0` | 二十一齿瓶盖边 | 盖仔 |

还没选定。选定后：颜色写进 `app/src/uni.scss` 和 `docs/DESIGN.md`，吉祥物和符号搬进 `app/scripts/gen-art.mjs`。

## 重新出图

零件在 `app/scripts/gen-brand.mjs`。

1. `cd app && npm run build:demo`，把 `dist/build/h5` 用静态服务开在 8123。
2. `node design/brand/theme-shots.mjs a b c` 截真实页面换色后的样子。
3. `node design/brand/boards.mjs <输出目录> <字体地址> <截图地址表.json>` 出画板。
4. `node design/brand/overview.mjs <画板目录> <输出.png>` 出并排总览。
