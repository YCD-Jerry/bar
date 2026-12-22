/** 到店二维码里的内容：带上局的编号，扫到别桌的码能直接说清楚 */
export const pickupText = (partyId: number, code: string) => `juxu:${partyId}:${code}`;

export function readPickup(text: string): { partyId: number; code: string } | null {
  const m = /^juxu:(\d+):(\d{6})$/.exec(text.trim());
  return m && { partyId: Number(m[1]), code: m[2] };
}

const HOUR = 3600_000;
/** 发局时可选的到店时间：开场前半小时到开场后三小时，每半小时一个 */
export const slotChoices = (start: Date) => Array.from({ length: 8 }, (_, i) => new Date(start.getTime() + (i - 1) * (HOUR / 2)));
