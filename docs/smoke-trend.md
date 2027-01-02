# GASエンドポイント・スモーク日次記録

毎朝の Production smoke 結果と、GAS 12エンドポイントの匿名応答（JSON=○、Access Denied等の HTML=×）を記録する。列順：blog本番/ステージング、list本番/ステージング、tweet本番/ステージング、alarm本番/ステージング、health本番/ステージング、asset本番/ステージング。Production smoke ワークフローが毎朝自動で追記する（2026-11-14 に cron の日次チェックから移行。それ以前の記録は台帳ドキュメントと作業用 trend.md にある）。

| 日付 | smoke | blog P/S | list P/S | tweet P/S | alarm P/S | health P/S | asset P/S | 備考 |
|---|---|---|---|---|---|---|---|---|
| 2026-11-14 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.46s / bucket 1.23s / stuff 3.17s / music 1.26s。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/43534583857 |
| 2026-11-14 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.66s / bucket 1.30s / stuff 3.06s / music 1.24s。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/43540167936 |
| 2026-11-15 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.43s / bucket 1.52s / stuff 3.09s / music 1.10s |
| 2026-11-16 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.66s / bucket 1.37s / stuff 3.43s / music 1.05s |
| 2026-11-17 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.30s / bucket 1.39s / stuff 2.42s / music 2.29s |
| 2026-11-18 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.93s / bucket 1.87s / stuff 3.16s / music 1.32s |
| 2026-11-19 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.45s / bucket 1.59s / stuff 2.79s / music 1.72s |
| 2026-11-20 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.38s / bucket 2.91s / stuff 3.98s / music 2.93s。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/44658841754 |
| 2026-11-21 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.33s / bucket 2.67s / stuff 2.98s / music 3.78s |
| 2026-11-22 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.03s / bucket 3.00s / stuff 2.43s / music 2.52s。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/44969775402 |
| 2026-11-23 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.50s / bucket 2.60s / stuff 2.73s / music 3.06s。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/45094803830 |
| 2026-11-24 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.27s / bucket 3.20s / stuff 3.68s / music 3.36s。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/45331611100 |
| 2026-11-25 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 9.05s / bucket 3.26s / stuff -s / music 3.23s。異常: article-stuff。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/45543996054 |
| 2026-11-26 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.71s / bucket 3.08s / stuff 2.72s / music 2.64s。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/45748981489 |
| 2026-11-27 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.51s / bucket 2.61s / stuff 2.13s / music 2.37s |
| 2026-11-28 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.76s / bucket 2.58s / stuff 3.31s / music 2.51s |
| 2026-11-29 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.93s / bucket 2.84s / stuff 3.83s / music 3.75s |
| 2026-11-30 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 4.46s / bucket 2.79s / stuff 3.21s / music 4.27s |
| 2026-12-01 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.37s / bucket 2.98s / stuff -s / music 2.72s。異常: article-stuff。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/46620167834 |
| 2026-12-03 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.25s / bucket 3.25s / stuff 2.95s / music 3.63s |
| 2026-12-03 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 5.11s / bucket 3.46s / stuff 2.99s / music 3.30s |
| 2026-12-04 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/× | ○/○ | 特殊記事 map 3.60s / bucket 2.89s / stuff 2.97s / music 2.69s。異常: health-staging。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/47201315369 |
| 2026-12-04 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 4.29s / bucket 2.92s / stuff 2.93s / music 2.55s |
| 2026-12-05 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 4.10s / bucket 2.79s / stuff 4.72s / music 4.26s |
| 2026-12-06 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.51s / bucket 3.31s / stuff 4.11s / music 2.93s |
| 2026-12-07 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.87s / bucket 2.84s / stuff 3.55s / music 3.76s |
| 2026-12-08 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.96s / bucket 3.03s / stuff 2.73s / music 3.21s |
| 2026-12-09 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.56s / bucket 4.24s / stuff 2.77s / music 3.22s |
| 2026-12-10 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.89s / bucket 2.73s / stuff 2.73s / music 3.49s |
| 2026-12-11 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.65s / bucket 1.67s / stuff 3.16s / music 1.59s |
| 2026-12-12 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.61s / bucket 1.76s / stuff 2.88s / music 1.67s。異常: social-prod, social-staging。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/48965694086 |
| 2026-12-13 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.49s / bucket 1.01s / stuff 2.76s / music 0.92s |
| 2026-12-14 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.15s / bucket 1.56s / stuff 4.67s / music 1.32s |
| 2026-12-16 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 4.56s / bucket 4.30s / stuff 5.19s / music 2.76s |
| 2026-12-16 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.18s / bucket 2.50s / stuff 2.75s / music 3.68s |
| 2026-12-17 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.35s / bucket 3.12s / stuff 3.55s / music 3.15s |
| 2026-12-18 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.09s / bucket 2.57s / stuff 3.60s / music 2.51s |
| 2026-12-19 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.38s / bucket 1.23s / stuff 2.92s / music 1.20s |
| 2026-12-20 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.48s / bucket 2.60s / stuff 3.12s / music 2.88s |
| 2026-12-21 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.60s / bucket 2.90s / stuff -s / music 3.17s。異常: article-stuff。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/50699937211 |
| 2026-12-22 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.05s / bucket 1.51s / stuff 3.27s / music 1.37s |
| 2026-12-23 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.21s / bucket 1.85s / stuff 2.81s / music 1.63s |
| 2026-12-24 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.27s / bucket 3.43s / stuff 3.32s / music 2.75s |
| 2026-12-25 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.74s / bucket 2.94s / stuff 2.78s / music 2.52s |
| 2026-12-26 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.88s / bucket 2.38s / stuff 3.18s / music 2.96s |
| 2026-12-27 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.33s / bucket 1.19s / stuff 2.32s / music 1.38s。異常: social-prod, social-staging。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/52031554237 |
| 2026-12-28 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.76s / bucket 2.37s / stuff 2.89s / music 2.80s |
| 2026-12-29 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.46s / bucket 1.28s / stuff 3.19s / music 3.18s |
| 2026-12-30 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 1.71s / bucket 1.55s / stuff 3.24s / music 1.44s |
| 2026-12-31 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.04s / bucket 3.06s / stuff 2.82s / music 3.52s |
| 2027-01-01 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 2.70s / bucket 2.68s / stuff 2.92s / music 2.78s |
| 2027-01-01 | success | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 4.82s / bucket 3.31s / stuff 2.77s / music 3.55s |
| 2027-01-02 | failure | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | ○/○ | 特殊記事 map 3.00s / bucket 3.54s / stuff 3.17s / music 2.34s。異常: gmail-prod, gmail-staging。ラン: https://github.com/freddiefujiwara/freddiefujiwara.github.io/actions/runs/53232120718 |
