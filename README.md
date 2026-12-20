# majsoul-paifu-json 雀魂の牌譜URLをjsonにするやつ

![Last commit](https://img.shields.io/github/last-commit/sakots/majsoul-paifu-json)
![version](https://img.shields.io/github/v/release/sakots/majsoul-paifu-json)
![Downloads](https://img.shields.io/github/downloads/sakots/majsoul-paifu-json/total)
![License](https://img.shields.io/github/license/sakots/majsoul-paifu-json)

雀魂日本版の四麻共有牌譜を、ブラウザの書き出しから天鳳形式 JSON として保存します。

## 初版での使い方

Linux デスクトップ（`xdg-open`）、Node.js 22.18 以上、pnpm、および共有牌譜を S キーで天鳳 `tenhou.net/6` JSON に書き出すユーザースクリプトが必要です。事前に既定ブラウザでスクリプトを有効にし、雀魂にログインしてください。スクリプトは非公式で、この CLI には同梱しません。

```sh
pnpm paifu 'https://game.mahjongsoul.com/?paipu=対局ID' paifu.json
```

ブラウザで牌譜が開いたら S キーを押し、保存された JSON のパスを端末に入力します。CLI は JSON の `ref` が共有 URL の対局 ID と一致する場合に限り、内容を変えずに保存します。既存ファイルは上書きしません。認証情報は CLI に入力しません。局やイベントの完全性は保証せず、レビュー可否は各 AI に委ねます。

- **Mortal:** [mjai-reviewer](https://github.com/Equim-chan/mjai-reviewer) をセットアップし、`mjai-reviewer -e mortal -i paifu.json -a 0` を実行します。`0` は東家から数えた対象席の番号（0〜3）です。
- **Miai:** [Miai Riichi Viewer](https://github.com/nanomena/miai-riichi-viewer#import-local-game-logs) デスクトップ版で **Game library → Bulk import** を選び、`paifu.json` を取り込んで対象席を選択します。

## 更新履歴

### [2026/12/20] v0.1.0

- 牌譜変換 CLI の設計資料を追加
- 牌譜変換 CLI の設計に Miai Riichi Viewer を取り込み先として追加
- 共有牌譜 URL をブラウザ経由で取得する手順と、Mortal・Miai での読み込み手順を追加
- S キーで書き出した牌譜を対局 ID の照合後に保存する CLI を追加
