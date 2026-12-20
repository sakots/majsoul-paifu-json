import { writeFile } from 'node:fs/promises';

const share = /^(\d{6}-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})(?:_a\d+(?:_\d+)?)?$/;

type Replay = { ref: string; name: string[]; log: unknown[][] };

function isReplay(value: unknown, id: string): value is Replay {
  if (!value || typeof value !== 'object') return false;
  const { ref, name, log } = value as Partial<Replay>;
  return ref === id && Array.isArray(name) && name.length === 4 &&
    Array.from(name).every(n => typeof n === 'string') && Array.isArray(log) && log.length > 0 &&
    Array.from(log).every(round => Array.isArray(round) && round.length === 17);
}

export async function exportReplay(input: string, path: string, acquire: (url: URL, id: string) => Promise<unknown>) {
  const url = URL.parse(input);
  const params = url?.searchParams.getAll('paipu');
  const id = params?.length === 1 ? share.exec(params[0])?.[1] : undefined;
  if (!url || url.origin !== 'https://game.mahjongsoul.com' || url.username || url.password ||
      (url.pathname !== '/' && url.pathname !== '/index.html') || !id) {
    throw new Error('日本版の共有牌譜 URL を指定してください');
  }
  const replay = await acquire(url, id);
  if (!isReplay(replay, id)) throw new Error('対局 ID が異なるか、未対応の牌譜形式です');
  await writeFile(path, JSON.stringify(replay) + '\n', { flag: 'wx' });
}
