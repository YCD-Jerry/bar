# 局序的专属设计语言

## 第二轮：三只怪家伙

第一轮被否：三套是同一张脸换道具，还都在解释产品。第二轮的规矩：每只只有一处长得不对劲，不解释含义，不共用脸，涂黑也认得出。画风仍是平涂，页面上的 12 个酒搭子不动。

| | 哪儿不对劲 | 颜色 | 用法 |
|---|---|---|---|
| 大嘴 | 嘴长在头顶，舌头挂下来 | 薄荷 `#A5F0C6` + 深酒红 `#5C0A26` | 整个页面就是它的身子 |
| 多腿 | 腿太多，鞋都不成对 | 淡紫 `#C9B0FF` + 朱红 `#FF3D17` | 卡片、桌牌都能长腿 |
| 长脖 | 脖子没有尽头，会打结 | 橘 `#FF5A1F` + 冰蓝 `#BFE6FF` | 绕着字和按钮走 |

角色在 `app/scripts/gen-mascot.mjs`，页面截图 `weird-shots.mjs`，画板 `weird-boards.mjs`，总览 `overview-2.png`。名字是暂用的，还没选定。

## 第一轮（已否）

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
