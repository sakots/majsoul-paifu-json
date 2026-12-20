# Proposal

## Why

雀魂の共有牌譜をローカルファイルとして保存し、Mortal と Miai の両方でレビューできるようにする。

## What Changes

- 日本版の四麻の共有牌譜 URL を1件受け取る CLI を追加する。
- ログイン済みのブラウザで利用者が S キーを押し、既存のユーザースクリプトが生成した天鳳 `tenhou.net/6` JSON を CLI が照合して保存する。三麻、海外版、一括取得、この CLI 自体の GUI は対象外。

## Capabilities

### New Capabilities

- `paifu-export`: 雀魂共有牌譜 URL から天鳳形式のファイルを保存する。

### Modified Capabilities

なし。

## Impact

TypeScript、Node.js、pnpm の CLI とテストを追加し、README と changelog を更新する。CLI は牌譜イベントを変換せず、完全性やレビュー可否を保証しない。
