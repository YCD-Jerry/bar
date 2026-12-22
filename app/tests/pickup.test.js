import test from 'node:test';
import assert from 'node:assert/strict';
import { pickupText, readPickup, slotChoices } from '../src/utils/pickup.ts';

test('到店码: 写进去能读出来，别的二维码不认', () => {
  assert.deepEqual(readPickup(pickupText(12, '004821')), { partyId: 12, code: '004821' });
  for (const x of ['', 'https://example.com', 'juxu:12:12345', 'juxu:12:1234567']) assert.equal(readPickup(x), null);
});

test('到店时间: 22:00 开场，能选到次日凌晨', () => {
  const s = slotChoices(new Date('2026-12-22T22:00:00+08:00')).map((d) => d.toISOString());
  assert.equal(s.length, 8);
  assert.equal(s[1], '2026-12-22T14:00:00.000Z');
  assert.ok(s.includes('2026-12-22T16:00:00.000Z')); // 12 月 23 日 00:00
});
