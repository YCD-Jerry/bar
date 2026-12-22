import { ref } from 'vue';

/** 只存在本机的偏好。语言在 i18n.ts。 */
const BUZZ = 'zuju_buzz';
export const buzz = ref(uni.getStorageSync(BUZZ) !== 'off');
export function setBuzz(on: boolean) {
  buzz.value = on;
  uni.setStorageSync(BUZZ, on ? 'on' : 'off');
}
