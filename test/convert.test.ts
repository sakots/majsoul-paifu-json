import assert from 'node:assert/strict';
import { test } from 'node:test';
import { convertDiscard } from '../src/convert.ts';

test('preserves red fives and honors on hand discards', () => {
  for (const [tile, expected] of [['0m', 51], ['0p', 52], ['0s', 53], ['5p', 25], ['7z', 47]] as const) {
    assert.equal(convertDiscard({ tile, moqie: false, is_liqi: false }), expected);
  }
});

test('distinguishes hand-discard riichi from drawn-tile riichi', () => {
  assert.equal(convertDiscard({ tile: '0p', moqie: false, is_liqi: true }), 'r52');
  assert.equal(convertDiscard({ tile: '0p', moqie: true, is_liqi: true }), 'r60');
  assert.equal(convertDiscard({ tile: '0p', moqie: true, is_liqi: false }), 60);
});

test('rejects invalid tiles even if the output would be the tsumogiri marker', () => {
  for (const tile of ['0z', '8z', '10m', '5x', '5m\n', '']) {
    assert.throws(() => convertDiscard({ tile, moqie: true, is_liqi: false }), /未対応の牌/);
  }
});
