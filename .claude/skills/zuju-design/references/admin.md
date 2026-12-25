# 管理后台

`admin/` 是 Vue 3 + Element Plus + ECharts。后台也要好看，和用户端是同一个产品，不要做成默认的灰白表格系统。

- 变量和 Element Plus 覆盖都在 `admin/src/styles/theme.css`。先改变量，不在页面里逐个覆盖。
- 字体、插画和角色直接引用 `app/`，不复制一份，所以构建后台要有完整仓库。
- 左侧黄色导航，选中项是黑色胶囊；页面标题用标题字体；内容放白色 `.panel`，圆角 26px。
- 看板最上面是一两块大色块，放最重要的数字和待办，配一个酒搭子。其他区域保持白底，数据才看得清。
- 头像用 `mateOf(id)`，和用户端同一个人是同一个角色。

## 数据和状态

- 彩色徽章只给需要处理的状态，正常状态用灰色 `data-hue="gray"`。满屏彩色等于没有重点。
- 徽章写法：`<span class="badge" data-hue="red">退款失败</span>`。
- 图表用 `initChart()`，颜色按蓝、红、`--chart-teal` 取。黄和青柠在白底上看不清，不要画线。
- 图表标题写成问题或人话，例如“每天有多少人用”“从看到局到付款”。
- 后台所有写操作都会记日志，菜单按权限显示。新页面要在 `router.ts` 里写 `perm`，权限定义在 `server/src/common/permissions.ts`。

## 表格

- 不写死宽度的列给 `min-width="130"`，操作列 `fixed="right"`。窄屏横着滑，不要把字挤成一竖条。
- 时间用 `dt()`，精确到分钟。页面名、事件名、操作日志都翻成中文再显示（`src/utils.ts`），不要露出接口路径。

## 试用版

`npm run build:demo` 打出不用后端的试用版（`dist-demo/`），数据在 `src/api/demo.ts`。加了新接口，这里也补上假数据。店名、人名一律写“示例”。

检查：`cd admin && npm run build && npm run build:demo`，电脑 1440 和手机 390 两种宽度都看一遍。
