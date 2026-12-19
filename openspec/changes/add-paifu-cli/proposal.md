# Proposal

## Why

雀魂の共有牌譜をローカルファイルとして保存し、Mortal と Miai の両方でレビューできるようにする。

## What Changes

- 日本版の四麻の共有牌譜 URL を1件受け取る CLI を追加する。
- 両方のレビュー環境で使う天鳳 `tenhou.net/6` JSON を出力する。三麻、海外版、一括取得、GUI は対象外。

## Capabilities

### New Capabilities

- `paifu-export`: 雀魂共有牌譜 URL から天鳳形式のファイルを保存する。

### Modified Capabilities

なし。

## Impact

TypeScript、Node.js、pnpm の CLI とテストを追加し、README と changelog を更新する。雀魂の取得経路と認証要件は実装の最初に確認する。
