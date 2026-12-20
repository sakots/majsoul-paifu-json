# majsoul-paifu-json 雀魂の牌譜URLをjsonにするやつ

![Last commit](https://img.shields.io/github/last-commit/sakots/majsoul-paifu-json)
![version](https://img.shields.io/github/v/release/sakots/majsoul-paifu-json)
![Downloads](https://img.shields.io/github/downloads/sakots/majsoul-paifu-json/total)
![License](https://img.shields.io/github/license/sakots/majsoul-paifu-json)

初版は、同じ天鳳形式 JSON を Mortal（mjai-reviewer）と Miai Riichi Viewer の両方で使えるようにする予定です。詳しくは [雀魂牌譜変換 CLI の設計](docs/paifu-cli-design.md) を参照してください。

## 初版での使い方

CLI に日本版の四麻の共有牌譜 URL（`https://game.mahjongsoul.com/?paipu=…`）と出力先を指定します。初回やログインの期限が切れたときは、CLI が開いた専用ブラウザで利用者が雀魂にログインします。認証コードやトークンを CLI に入力する必要はありません。指定した対局だけを天鳳 `tenhou.net/6` JSON として保存し、既存ファイルは上書きしません。未対応の牌譜や変換に失敗した牌譜は保存しません。

- **Mortal:** [mjai-reviewer](https://github.com/Equim-chan/mjai-reviewer) をセットアップし、`mjai-reviewer -e mortal -i paifu.json -a 0` を実行します。`0` は東家から数えた対象席の番号（0〜3）です。
- **Miai:** [Miai Riichi Viewer](https://github.com/nanomena/miai-riichi-viewer#import-local-game-logs) デスクトップ版で **Game library → Bulk import** を選び、`paifu.json` を取り込んで対象席を選択します。

## 更新履歴

### [2026/12/20] v0.1.0

- 牌譜変換 CLI の設計資料を追加
- 牌譜変換 CLI の設計に Miai Riichi Viewer を取り込み先として追加
- 共有牌譜 URL をブラウザ経由で取得する手順と、Mortal・Miai での読み込み手順を追加
