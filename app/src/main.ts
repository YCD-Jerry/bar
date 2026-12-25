import { createSSRApp } from "vue";
import App from "./App.vue";
import { localizeChrome } from "./utils/i18n";
import { trackPageView } from "./utils/track";
// #ifdef H5
import "./utils/drag-scroll";
// #endif

export function createApp() {
  const app = createSSRApp(App);
  // 每个页面显示时：按当前语言改页面标题和底部标签，再自动记录一次访问
  app.mixin({
    onShow() {
      setTimeout(localizeChrome, 0);
      setTimeout(trackPageView, 0);
    },
  });
  return {
    app,
  };
}
