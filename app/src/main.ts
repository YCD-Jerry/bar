import { createSSRApp } from "vue";
import App from "./App.vue";
import { trackPageView } from "./utils/track";

export function createApp() {
  const app = createSSRApp(App);
  // 全局埋点：每个页面显示时自动记录一次访问
  app.mixin({
    onShow() {
      setTimeout(trackPageView, 0);
    },
  });
  return {
    app,
  };
}
