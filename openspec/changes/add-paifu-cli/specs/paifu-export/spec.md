## Purpose

雀魂日本版の四麻で利用者が閲覧できる共有牌譜を、複数の麻雀 AI で同じ対局をレビューできるローカルファイルとして保存する。

## ADDED Requirements

### Requirement: 共有牌譜の出力
CLI は日本版の四麻の共有牌譜 URL を1件受け取り、ログイン済みブラウザで利用者が S キーで書き出した天鳳 `tenhou.net/6` JSON を、対局 ID の照合後に1件保存しなければならない (MUST)。CLI は局やイベントの完全性を保証せず、レビュー可否は Mortal（mjai-reviewer）と Miai Riichi Viewer に委ねる。

#### Scenario: 対局 ID が一致する
- **WHEN** 書き出しファイルが JSON として解析でき、その `ref` が入力 URL の対局 ID と一致するとき
- **THEN** CLI は書き出し内容を変更せず保存する

### Requirement: 安全な失敗
CLI は不正な URL、書き出しの取得失敗、JSON の解析失敗、対局 ID の不一致または保存失敗を標準エラー出力に報告し、非ゼロで終了しなければならない (MUST)。既存のファイルを上書きしてはならない (MUST NOT)。

#### Scenario: 不正 URL
- **WHEN** URL が不正または非対応であるとき
- **THEN** 通信せず、出力ファイルを作らない

#### Scenario: 書き出しの取得または照合に失敗
- **WHEN** 書き出しを取得できないか、JSON として解析できないか、対局 ID が一致しないとき
- **THEN** 出力ファイルを作らない

#### Scenario: 出力先が既存
- **WHEN** 指定した出力ファイルがすでに存在するとき
- **THEN** 元の内容を保持する
