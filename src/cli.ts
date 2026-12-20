import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { promisify } from 'node:util';
import { exportReplay } from './export.ts';

const exec = promisify(execFile);

async function acquire(url: URL) {
  await exec('xdg-open', [url.href]).catch(() => {
    throw new Error('ブラウザを起動できません。Linux デスクトップで xdg-open を確認してください');
  });
  console.error('牌譜画面で S キーを押し、書き出した JSON のファイルパスを入力してください:');
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity, terminal: Boolean(process.stdin.isTTY) });
  try {
    for await (const line of lines) {
      const path = line.trim();
      if (path) return await readFile(path);
      break;
    }
    throw new Error('書き出した JSON のファイルパスが指定されていません');
  } finally {
    lines.close();
  }
}

try {
  const args = process.argv.slice(2);
  if (args.length !== 2) throw new Error('使い方: pnpm paifu <共有牌譜 URL> <出力ファイル>');
  await exportReplay(args[0], args[1], acquire);
  console.log(`保存しました: ${args[1]}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
