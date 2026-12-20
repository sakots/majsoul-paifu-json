import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { exportReplay } from '../src/export.ts';

const id = '260101-00000000-0000-0000-0000-000000000001';
const url = `https://game.mahjongsoul.com/?paipu=${id}_a123`;
// Synthetic Tenhou-format payload used at the persistence boundary, not a game simulation.
const replay = { ref: id, name: ['東', '南', '西', '北'], log: [
  [[0,0,0], [25000,25000,25000,25000], [19], [],
    [51], [11], ['r60'], [], ['p121212'], [12], [], [], [], [], [], [], ['流局']],
] };

async function withOutput(run: (path: string) => Promise<void>) {
  const dir = await mkdtemp(join(tmpdir(), 'paifu-test-'));
  try { await run(join(dir, 'replay.json')); }
  finally { await rm(dir, { recursive: true, force: true }); }
}

test('saves a matching synthetic replay without changing its events', () => withOutput(async path => {
  const source = '\uFEFF' + JSON.stringify(replay, null, 2) + '\r\n';
  await exportReplay(url, path, async () => Buffer.from(source));
  assert.equal(await readFile(path, 'utf8'), source);
}));

test('rejects invalid URLs before acquisition', () => withOutput(async path => {
  for (const input of [url.replace('https:', 'http:'), url.replace('.com/', '.com.example/'), `${url}&paipu=${id}`, `${url}garbage`, 'not a URL']) {
    await assert.rejects(exportReplay(input, path, async () => { assert.fail('unexpected acquisition'); }), /共有牌譜 URL/);
  }
  await assert.rejects(readFile(path), { code: 'ENOENT' });
}));

test('does not save on acquisition failure, invalid JSON or wrong match', () => withOutput(async path => {
  await assert.rejects(exportReplay(url, path, async () => { throw new Error('取得失敗'); }), /取得失敗/);
  await assert.rejects(exportReplay(url, path, async () => Buffer.from('{"ref":')), /JSON/);
  for (const value of [{ ref: 'wrong' }, null, {}]) {
    await assert.rejects(exportReplay(url, path, async () => Buffer.from(JSON.stringify(value))), /対局 ID/);
  }
  await assert.rejects(readFile(path), { code: 'ENOENT' });
}));

test('does not overwrite an existing output', () => withOutput(async path => {
  await writeFile(path, 'keep');
  await assert.rejects(exportReplay(url, path, async () => Buffer.from(JSON.stringify(replay))), { code: 'EEXIST' });
  assert.equal(await readFile(path, 'utf8'), 'keep');
}));
