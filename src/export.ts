import { writeFile } from 'node:fs/promises';

const share = /^(\d{6}-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})(?:_a\d+(?:_\d+)?)?$/;

export async function exportReplay(input: string, path: string, acquire: (url: URL) => Promise<Buffer>) {
  const url = URL.parse(input);
  const params = url?.searchParams.getAll('paipu');
  const id = params?.length === 1 ? share.exec(params[0])?.[1] : undefined;
  if (!url || url.origin !== 'https://game.mahjongsoul.com' || url.username || url.password ||
      (url.pathname !== '/' && url.pathname !== '/index.html') || !id) {
    throw new Error('日本版の共有牌譜 URL を指定してください');
  }
  const bytes = await acquire(url);
  let replay: unknown;
  try {
    replay = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new Error('書き出しファイルを UTF-8 JSON として読み込めません');
  }
  if (!replay || typeof replay !== 'object' || !('ref' in replay) || replay.ref !== id) {
    throw new Error('書き出しファイルの対局 ID が共有 URL と一致しません');
  }
  await writeFile(path, bytes, { flag: 'wx' });
}
