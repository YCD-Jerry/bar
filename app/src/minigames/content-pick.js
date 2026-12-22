// 按当前语言选题库。游戏页面都是点进来才创建的，换语言要先退出去进设置，所以进页面时选一次就够。
import { addEnglish, lang } from '@/utils/i18n';
import * as zh from './content.js';
import * as en from './content.en.js';

addEnglish(en.EN_UI);
/** @returns {typeof zh} */
export const content = () => /** @type {any} */ (lang.value === 'zh' ? zh : en);
