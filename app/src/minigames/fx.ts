// 震动反馈。小程序 / APP / H5 三端统一走 uni API，不支持的端静默忽略。
// TODO：提示音需要放本地短音频（static/sfx/*.mp3）后用 uni.createInnerAudioContext 播放。
export function tap() {
  uni.vibrateShort({ fail: () => undefined });
}
export function thud() {
  uni.vibrateLong({ fail: () => undefined });
}

/** GameShell 通过 ref 暴露的方法。 */
export interface ShellRef {
  flash(options: { title: string; lines?: string[]; hue?: string; onClose?: () => void }): void;
}
