# 雀魂牌譜変換 CLI の設計

## 初版の対象

雀魂日本版の四麻の共有牌譜 URL を1件受け取り、天鳳 `tenhou.net/6` 形式の JSON ファイルを保存する。初版の取り込み先は [mjai-reviewer](https://github.com/Equim-chan/mjai-reviewer) + Mortal と [Miai Riichi Viewer](https://github.com/nanomena/miai-riichi-viewer#import-local-game-logs)。両方で同じ JSON ファイルを使い、AI ごとの出力形式は設けない。三麻、海外版、一括取得、この CLI 自体の GUI は対象外。CLI は TypeScript・Node.js・pnpm で実装する。

## 処理と失敗時の動作

1. URL を解析し、対応ホスト・牌譜パラメータを検証して対局 ID を取り出す。不正な入力では通信しない。
2. 既定ブラウザで共有 URL を開く。利用者が S キー対応のユーザースクリプトで書き出し、保存されたファイルのパスを CLI に入力する。
3. ファイルが UTF-8 JSON として解析でき、`ref` が入力 URL の対局 ID と一致することを確認する。
4. 内容を変更せず保存し、既存ファイルは上書きしない。入力不正、取得失敗、照合失敗、保存失敗は標準エラー出力に報告し、非ゼロで終了する。

## 認証と取得経路

- ログインは利用者が既定ブラウザ内で行う。CLI は通信や認証情報を読み出さず、書き出しに使う非公式スクリプトを同梱しない。
- CLI は牌譜を変換せず、局やイベントの完全性を保証しない。レビュー可否は各レビュー環境に委ねる。
- [mjai-reviewer の README](https://github.com/Equim-chan/mjai-reviewer#readme) は天鳳形式のローカル入力で対象プレイヤーの指定が必要としている。牌譜に全席のデータを保持し、README の利用例に席番号の指定を含める。
- [Miai Riichi Viewer の公式手順](https://github.com/nanomena/miai-riichi-viewer#import-local-game-logs) では、デスクトップ版の **Game library → Bulk import** で、1対局を含む天鳳形式の JSON ファイルを選ぶ。取り込み後に対象席を選んでレビューを開始する。この手順を README に含める。推論エンジン Mikiri に直接渡す MJAI イベント列は出力しない。

## 実装・受け入れ順

1. 取得経路を確認し、README に対応 URL、認証要件、対応ルール、出力と読み込み手順を記載する。changelog に変更内容を記載する。
2. URL の正常系・異常系、書き出しの取得失敗、不正 JSON、対局 ID の不一致、出力先の衝突と、正常時の内容保持をテストする。
3. CLI から共有牌譜を1件保存し、同じファイルを mjai-reviewer + Mortal と Miai Riichi Viewer の両方に読み込ませ、同じ席のレビューが完了することを受け入れ条件とする。
