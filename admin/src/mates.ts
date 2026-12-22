// 酒搭子头像，与小程序同一套角色和顺序（见 app/src/utils/mates.ts）
import { MATES } from '../../app/src/utils/mates';

const files = import.meta.glob<string>('@art/mate-*.svg', { eager: true, query: '?url', import: 'default' });
const byKey = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.match(/mate-(\w+)\.svg$/)![1], url]));
export const mateOf = (id: number) => {
  const m = MATES[((id % MATES.length) + MATES.length) % MATES.length];
  return { src: byKey[m.key], bg: m.bg, name: m.name };
};
