import assert from 'node:assert/strict';
import { test } from 'node:test';
import { convertDiscard, convertRound, type RoundEvent } from '../src/convert.ts';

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

const start = {
  round: 0, dealer: 0, honba: 0, riichi: 0,
  scores: [25000, 25000, 25000, 25000] as const,
  doras: ['9m'],
  hands: [
    '1m 2m 3m 4m 6m 7m 8m 1p 2p 3p 4p 6p 1z 0p',
    '1m 2m 3m 4m 5m 6m 7m 8m 9m 5p 5p 2z 2z',
    '1s 1s 2s 3s 4s 5s 6s 7s 8s 9s 3z 3z 4z',
    '2m 3m 4m 2p 3p 4p 2s 3s 4s 5z 5z 4z 4z',
  ].map(hand => hand.split(' ')),
};

const turns = [
  { kind: 'discard', seat: 0, tile: '0p', moqie: true, is_liqi: false },
  { kind: 'pon', seat: 1, from: 0, tiles: ['5p', '5p', '0p'] },
  { kind: 'discard', seat: 1, tile: '2z', moqie: false, is_liqi: false },
  { kind: 'draw', seat: 2, tile: '3z' },
  { kind: 'discard', seat: 2, tile: '1s', moqie: false, is_liqi: true },
  { kind: 'draw', seat: 3, tile: '4z' },
] as const satisfies readonly RoundEvent[];

const expectedTurns = [
  [11, 12, 13, 14, 16, 17, 18, 21, 22, 23, 24, 26, 41], [52], [60],
  [11, 12, 13, 14, 15, 16, 17, 18, 19, 25, 25, 42, 42], ['p522525'], [42],
  [31, 31, 32, 33, 34, 35, 36, 37, 38, 39, 43, 43, 44], [43], ['r31'],
  [12, 13, 14, 22, 23, 24, 32, 33, 34, 45, 45, 44, 44], [44], [60],
];

const finalDiscard = { kind: 'discard', seat: 3, tile: '4z', moqie: true, is_liqi: false } as const;

test('converts a full round with red-five pon, riichi and ron', () => {
  const win = { kind: 'win', ura: ['2m'], wins: [{
    seat: 2, from: 3, liability: 2, points: '満貫8000点',
    yaku: ['立直(1飜)', '自風 西(1飜)', '一気通貫(2飜)'], delta: [0, 0, 9000, -8000],
  }] } as const;
  assert.deepEqual(convertRound(start, [...turns, finalDiscard, win]), [
    [0, 0, 0], [25000, 25000, 25000, 25000], [19], [12],
    ...expectedTurns, ['和了', [0, 0, 9000, -8000], [2, 3, 2, '満貫8000点', '立直(1飜)', '自風 西(1飜)', '一気通貫(2飜)']],
  ]);
});

test('converts a full synthetic draw round with seat-ordered score changes', () => {
  const draw = { kind: 'exhaustiveDraw', delta: [-1500, 1500, 1500, -1500] } as const;
  assert.deepEqual(convertRound(start, [...turns, finalDiscard, draw]), [
    [0, 0, 0], [25000, 25000, 25000, 25000], [19], [],
    ...expectedTurns, ['流局', [-1500, 1500, 1500, -1500]],
  ]);
});

test('places chi and open-kan markers at the called tile', () => {
  const end = { kind: 'exhaustiveDraw', delta: [0, 0, 0, 0] } as const;
  const chi = convertRound(start, [
    finalDiscard,
    { kind: 'discard', seat: 0, tile: '1m', moqie: false, is_liqi: false },
    { kind: 'chi', seat: 1, from: 0, tiles: ['2m', '3m', '1m'] },
    end,
  ]);
  assert.deepEqual(chi[8], ['c111213']);

  const kan = convertRound(start, [
    turns[0],
    { kind: 'daiminkan', seat: 3, from: 0, tiles: ['5p', '5p', '5p', '0p'] },
    end,
  ]);
  assert.deepEqual(kan[14], ['252525m52']);
  assert.deepEqual(kan[15], [0]);
  assert.throws(() => convertRound(start, [
    turns[0], { kind: 'pon', seat: 1, from: 2, tiles: ['5p', '5p', '0p'] }, end,
  ]), /未対応の鳴きイベント/);
});

test('rejects unknown events, missing results, and events after the result', () => {
  const end = { kind: 'exhaustiveDraw', delta: [0, 0, 0, 0] } as const;
  assert.throws(() => convertRound(start, [{ kind: 'futureEvent' } as unknown as RoundEvent, end]), /未対応の牌譜イベント/);
  assert.throws(() => convertRound(start, turns), /終局結果/);
  assert.throws(() => convertRound(start, [end, ...turns]), /終局後/);
});
