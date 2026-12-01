# explore — AI による毎朝のサイト一巡

[e2e](https://e2e.com) の `explore` を使い、AI エージェントが初見の訪問者として
freddiefujiwara.com をトップページから一巡し、リンク切れ・表示の崩れ・
読み込みのまま止まる画面などを報告する仕組みです。

- 実行: `.github/workflows/explore.yml`（毎朝 06:40 JST + 手動実行）
- 位置づけ: 本番スモーク（`smoke.yml`、毎朝 06:00）の**上乗せ**。
  決定的なチェックはスモークが担い、こちらは想定外の壊れ方の発見用。
  問題が見つかってもジョブは失敗にしない（非ゲート）。
- 結果: ジョブのステップサマリーと artifact（`explore-results`）に残る。
- モデル: Gemini（`gemini-2.5-flash`、AI Studio キーを GitHub Secrets の
  `GOOGLE_GENERATIVE_AI_API_KEY` に登録）。1回あたり数十円のオーダー。
- Findings はモデルの主張＋証拠であり、検証済みの不具合ではない。
  対応前に実物で裏を取ること。

このディレクトリは自己完結しており、サイト本体の依存関係・テストには
干渉しません（ルートの vitest は `tests/**/*.test.js` のみが対象）。
