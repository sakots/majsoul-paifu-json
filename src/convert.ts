type Discard = { tile: string; moqie: boolean; is_liqi: boolean };

const suits = 'mpsz';

export function convertDiscard({ tile, moqie, is_liqi }: Discard): number | `r${number}` {
  const suit = suits.indexOf(tile[1] ?? '', 0);
  const rank = tile.charCodeAt(0) - 48;
  if (tile.length !== 2 || suit < 0 || rank < 0 || rank > 9 ||
      (suit === 3 && (rank === 0 || rank > 7))) {
    throw new Error(`未対応の牌: ${JSON.stringify(tile)}`);
  }
  const discard = moqie ? 60 : rank === 0 ? 51 + suit : 10 * (suit + 1) + rank;
  return is_liqi ? `r${discard}` : discard;
}
