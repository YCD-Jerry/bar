// 震动反馈。小程序 / APP / H5 三端统一走 uni API，不支持的端静默忽略。
// TODO：提示音需要放本地短音频（static/sfx/*.mp3）后用 uni.createInnerAudioContext 播放。
import { buzz } from '@/utils/prefs';

export function tap() {
  if (!buzz.value) return;
  uni.vibrateShort({ fail: () => undefined });
}
export function thud() {
  if (!buzz.value) return;
  uni.vibrateLong({ fail: () => undefined });
}

export interface FlashOptions {
  title: string;
  lines?: string[];
  /** 换一种底色，默认用本游戏的颜色 */
  hue?: string;
  /** static/art 里的插画名 */
  art?: string;
  /** 一局还没结束（例如谁是卧底中途出局），不计入游戏次数 */
  midway?: boolean;
  /** 一起上报的数据，例如 { score } */
  stats?: Record<string, unknown>;
  onClose?: () => void;
}
/** GameShell 通过 ref 暴露的方法。 */
export interface ShellRef {
  flash(options: FlashOptions): void;
}
