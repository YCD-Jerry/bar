// 完整标题字体（给局名、昵称等动态文字用）。H5 走 App.vue 里的 @font-face；
// 小程序和 APP 包体有限，把 static/h5/zuju-full.woff2 传到自己的 CDN 后配置 VITE_FONT_URL。
export function loadFullFont() {
  const url = import.meta.env.VITE_FONT_URL as string | undefined;
  if (!url) return;
  uni.loadFontFace({ family: 'ZujuFull', source: `url("${url}")`, global: true, fail: () => undefined } as any);
}
