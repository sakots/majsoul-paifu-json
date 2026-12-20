type Discard = { tile: string; moqie: boolean; is_liqi: boolean };

const suits = 'mpsz';

function tileCode(tile: string): number {
  const suit = suits.indexOf(tile[1] ?? '');
  const rank = tile.charCodeAt(0) - 48;
  if (tile.length !== 2 || suit < 0 || rank < 0 || rank > 9 ||
      (suit === 3 && (rank === 0 || rank > 7))) {
    throw new Error(`未対応の牌: ${JSON.stringify(tile)}`);
  }
  return rank === 0 ? 51 + suit : 10 * (suit + 1) + rank;
}

export function convertDiscard({ tile, moqie, is_liqi }: Discard): number | `r${number}` {
  const code = tileCode(tile);
  const discard = moqie ? 60 : code;
  return is_liqi ? `r${discard}` : discard;
}

type Seat = 0 | 1 | 2 | 3;
type Scores = readonly [number, number, number, number];
type Start = {
  round: number; dealer: Seat; honba: number; riichi: number;
  scores: Scores; doras: readonly string[]; hands: readonly (readonly string[])[];
};
type Win = {
  seat: Seat; from: Seat; liability: Seat; points: string;
  yaku: readonly string[]; delta: Scores;
};

export type RoundEvent =
  | ({ kind: 'discard'; seat: Seat } & Discard)
  | { kind: 'draw'; seat: Seat; tile: string }
  | { kind: 'dora'; tiles: readonly string[] }
  | { kind: 'chi' | 'pon' | 'daiminkan'; seat: Seat; from: Seat; tiles: readonly string[] }
  | { kind: 'win'; wins: readonly Win[]; ura: readonly string[] }
  | { kind: 'exhaustiveDraw'; delta: Scores };

type Result = Array<string | Scores | Array<Seat | string>>;

export function convertRound(start: Start, events: readonly RoundEvent[]) {
  if (start.hands.length !== 4 ||
      start.hands.some((hand, seat) => hand.length !== (seat === start.dealer ? 14 : 13))) {
    throw new Error('未対応の配牌形式です');
  }
  const hands = start.hands.map(hand => hand.map(tileCode));
  const draws = hands.map((): (number | string)[] => []);
  const discards = hands.map((): (number | string)[] => []);
  draws[start.dealer].push(hands[start.dealer].pop()!);
  let doras = start.doras.map(tileCode);
  let ura: number[] = [];
  let result: Result | undefined;
  let previousDiscard: { seat: Seat; tile: string } | undefined;

  for (const event of events) {
    if (result) throw new Error('終局後に牌譜イベントがあります');
    switch (event.kind) {
      case 'draw':
        draws[event.seat].push(tileCode(event.tile));
        previousDiscard = undefined;
        break;
      case 'discard':
        discards[event.seat].push(convertDiscard(event));
        previousDiscard = event;
        break;
      case 'dora':
        doras = event.tiles.map(tileCode);
        break;
      case 'chi':
      case 'pon':
      case 'daiminkan': {
        const direction = (event.seat - event.from + 3) % 4;
        const kan = event.kind === 'daiminkan';
        if (direction === 3 || (event.kind === 'chi' && direction !== 0) ||
            event.tiles.length !== (kan ? 4 : 3) ||
            previousDiscard?.seat !== event.from || previousDiscard.tile !== event.tiles.at(-1)) {
          throw new Error('未対応の鳴きイベントです');
        }
        const tiles = event.tiles.map(tile => String(tileCode(tile)));
        const called = tiles.pop();
        const marker = event.kind === 'chi' ? 'c' : kan ? 'm' : 'p';
        tiles.splice(kan && direction === 2 ? 3 : direction, 0, `${marker}${called}`);
        draws[event.seat].push(tiles.join(''));
        if (kan) discards[event.seat].push(0);
        previousDiscard = undefined;
        break;
      }
      case 'win':
        if (!event.wins.length) throw new Error('和了結果がありません');
        ura = event.ura.map(tileCode);
        result = ['和了'];
        for (const win of event.wins) {
          result.push(win.delta, [win.seat, win.from, win.liability, win.points, ...win.yaku]);
        }
        break;
      case 'exhaustiveDraw':
        result = ['流局', event.delta];
        break;
      default:
        throw new Error('未対応の牌譜イベントです');
    }
  }
  if (!result) throw new Error('終局結果がありません');
  return [
    [start.round, start.honba, start.riichi], start.scores, doras, ura,
    ...hands.flatMap((hand, seat) => [hand, draws[seat], discards[seat]]), result,
  ];
}
