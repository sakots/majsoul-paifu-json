# 雀魂牌譜変換 CLI の設計

## 初版の対象

雀魂日本版の四麻の共有牌譜 URL を1件受け取り、天鳳 `tenhou.net/6` 形式の JSON ファイルを保存する。初版の取り込み先は [mjai-reviewer](https://github.com/Equim-chan/mjai-reviewer) + Mortal と [Miai Riichi Viewer](https://github.com/nanomena/miai-riichi-viewer#import-local-game-logs)。両方で同じ JSON ファイルを使い、AI ごとの出力形式は設けない。三麻、海外版、一括取得、この CLI 自体の GUI は対象外。CLI は TypeScript・Node.js・pnpm で実装する。

## 処理と失敗時の動作

1. URL を解析し、対応ホスト・牌譜パラメータを検証して対局 ID を取り出す。不正な入力では通信しない。
2. 利用者に閲覧権限がある牌譜を取得し、バイナリの対局ヘッダーとイベント列をデコードする。取得と変換は分離し、変換テストは通信なしで実行する。
3. イベントを天鳳形式へ変換する。席順、局順、赤牌、鳴き、立直、和了・流局、点数を保持する。変換に必要な情報が欠けている場合は推測で補わない。
4. 変換がすべて成功した後に JSON を保存する。既存ファイルは上書きしない。入力不正、取得失敗、未対応形式、保存失敗は理由を標準エラー出力に出し、非ゼロで終了する。

## 実装前に確認すること

- [雀魂 API Wiki の例](https://wikiwiki.jp/majsoul-api/%E7%89%8C%E8%AD%9C%E3%82%92%E3%83%95%E3%82%A1%E3%82%A4%E3%83%AB%E3%81%AB%E4%BF%9D%E5%AD%98%E3%81%99%E3%82%8B%E3%81%AB%E3%82%83) と [downloadlogs.js](https://gist.github.com/Equim-chan/875a232a2c1d31181df8b3a8704c3112) はブラウザでログイン済みのクライアントを使用する。[外部クライアントの例](https://github.com/MahjongRepository/mahjong_soul_api/blob/master/example.py) も認証を前提とする。Node.js 単体の取得方法やログイン不要での取得は未確認。実装前に、閲覧可能な日本版の共有牌譜1件を取得できる経路と認証要件を確認し、利用者向けの手順を確定する。ブラウザ内部の認証情報を抽出する設計にはしない。
- [mjai-reviewer の README](https://github.com/Equim-chan/mjai-reviewer#readme) は天鳳形式のローカル入力で対象プレイヤーの指定が必要としている。牌譜に全席のデータを保持し、README の利用例に席番号の指定を含める。
- [Miai Riichi Viewer の公式手順](https://github.com/nanomena/miai-riichi-viewer#import-local-game-logs) では、デスクトップ版の **Game library → Bulk import** で、1対局を含む天鳳形式の JSON ファイルを選ぶ。取り込み後に対象席を選んでレビューを開始する。この手順を README に含める。推論エンジン Mikiri に直接渡す MJAI イベント列は出力しない。

## 実装・受け入れ順

1. 取得経路を確認し、README に対応 URL、認証要件、対応ルール、出力と読み込み手順を記載する。changelog に変更内容を記載する。
2. URL の正常系・異常系と、赤牌、鳴き、和了・流局を含む変換テストを先に書く。取得失敗、未対応形式、出力先の衝突で不完全な出力や上書きがないことも確認する。
3. 取得・変換・保存を実装する。CLI から共有牌譜を1件保存し、同じファイルを mjai-reviewer + Mortal と Miai Riichi Viewer の両方に読み込ませ、同じ席のレビューが完了することを受け入れ条件とする。
