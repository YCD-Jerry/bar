// 酒搭子：每个用户都是桌上的一味。没有头像的人按 id 固定分到一个角色。
export const MATES = [
  { key: 'lemon', name: '柠檬', bg: '#ff4b2b' },
  { key: 'cherry', name: '樱桃', bg: '#ffb3d1' },
  { key: 'beer', name: '扎啤', bg: '#2f5bff' },
  { key: 'fizz', name: '气泡', bg: '#ffd400' },
  { key: 'orange', name: '橙子', bg: '#7a4dff' },
  { key: 'ice', name: '冰块', bg: '#ff5fa2' },
  { key: 'berry', name: '草莓', bg: '#c6f432' },
  { key: 'olive', name: '橄榄', bg: '#ffd400' },
  { key: 'cap', name: '瓶盖', bg: '#c6f432' },
  { key: 'peanut', name: '花生', bg: '#00c2a8' },
  { key: 'mint', name: '薄荷', bg: '#ff5fa2' },
  { key: 'shaker', name: '雪克壶', bg: '#7a4dff' },
] as const;

export const mateAt = (i: number) => MATES[((i % MATES.length) + MATES.length) % MATES.length];
export const mateSrc = (i: number) => `/static/art/mate-${mateAt(i).key}.svg`;
