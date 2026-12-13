# Proxia v2 フロントエンド改修 設計書

対象：Bolt版 Proxia（`project-bolt-sb1-bakrbqo2`） → v2 プロトタイプ
データ：ADB v3.0（2026-05-10）。元のJSONは**一切変更していません**（追加のみ）。
状態：`npm run typecheck` エラー0／`npm run build` 成功／`npm run lint` エラー0。全368ページ（企業136・主体47・案件171ほか）を自動巡回し、表示崩れ・リンク切れ・コンソールエラーなし。

---

## A. 既存プロジェクトの診断

### A-1. 画面構造（改修前）

| 区分 | ルート | 実体 | 主な問題 |
|---|---|---|---|
| ホーム | `/` | `Home.tsx` | Decodeカードと「継続中」案件の羅列が中心。検索なし。最新イベントへの導線なし |
| 案件 | `/cases`, `/cases/:slug` | `Cases.tsx` / `CaseDetail.tsx` | 詳細は campaignId で検索するが、旧 `cases.ts` のslug（`3d-fujisoft` 等）や `standstill.ts`・`advisors.ts` からのリンクは一覧へ黙って戻る |
| 企業 | `/companies`, `/companies/:ticker` | `Companies.tsx` / `CompanyDetail.tsx` | 詳細は「キャンペーン履歴」1カードと概要のみ（サッポロHDで数行）。時系列・保有・資料なし |
| 活動家 | `/activists`, `/activists/:slug` | `Activists.tsx` / `ActivistDetail.tsx` | 旧 `activists.ts`（id=`oasis`）と新JSON（id=`A005`）を混在参照 |
| 分析系 | `/vulnerability` `/standstill` `/league-tables` | 各ページ | 「データ」ドロップダウンに集約。脆弱性スコアは案件件数からの試算で根拠表示なし |
| ナレッジ | `/decode` `/frameworks/*` | 各ページ | DB（企業・活動家）への導線が弱い。旧ID参照で活動家リンクが解決しない |
| その他 | `/watch` `/library` `/about` `/subscribe` | 各ページ | — |

### A-2. データ構造（主キー・外部キー）

| データ | 件数 | 主キー | 外部キー・関連 | 確認結果 |
|---|---|---|---|---|
| `activists.json` | 47 | `id` (A001–A047) | — | PE・事業会社・創業家（A035–A047）も同居。UIでは区別が必要 |
| `vehicles.json` | 96 | **なし** | `parentId`→activists | IDがないため、v2で `A004-V01` 形式を付番（アダプタ内） |
| `campaigns.json` | 171 | `campaignId` | `managerId`→activists／`ticker` | `vehicle`は自由記述で、**38件がVehicleマスタと一致しない**。`managerId`空1件。`ticker`に複数銘柄（`8014 / 3402`）や`3751(旧)`、`-`が混在 |
| `events.json` | 259 | `eventId` | `campaignId`／`managerId`／`ticker` | 参照整合は全件OK。`eventType`は**約85種の自由記述**。日付は日・月・年・期間（`2024-2025`）・`(?)`付きが混在（177件が日単位でない） |
| `companies_linkages.json` | 136 | `ticker` | `activists[]`・`campaigns[]` | campaignsから再生成可能な派生ビュー。`outcomeHistory`は全件空 |
| `decks.json` | 63 | `campaign_id` | `manager_id` | 日英のサイト・資料・書簡URLとアクセス確認結果あり（有用） |
| `tags.json` | — | `code` | — | 提案類型11・イベント類型15・結末13・メディアタグ16 |
| `companies.ts` / `cases.ts` / `activists.ts` | 16 / 6 / 3 | ticker / slug / id | — | 旧データ。`cases.ts`にURL `#` の資料5件、`companies.ts`の脆弱性因子は出典不明 |
| `editorial.ts` | 6案件・4主体 | campaignId / A-ID | — | 10の問いの解釈。**再利用価値が高い** |

### A-3. UI/UX 上の問題

1. 企業起点の探索が成立していない（企業詳細が薄く、時系列・保有・資料にたどれない）。
2. 横断検索がない。フィルタ状態がURLに残らない。
3. 「継続中」「否決」等のラベルを、保有判明・要求・会社対応・結果の区別なく同列に表示。
4. 日付精度の差（`2024-2025` 等）を無視して並べるため、時系列が前後する（サッポロHDで期間表記のイベントが末尾に来る等）。
5. 出典・更新日・データの性質（事実／抽出値／推計／編集部解釈）の区別が画面上にない。
6. 機能していないUI：資料URL `#`、旧slugのリンク切れ、ダークモードの不完全対応。

### A-4. データ接続上の問題

| 問題 | 件数 | v2での扱い |
|---|---|---|
| 案件の`vehicle`表記がマスタと未照合 | 38件 | 推測で結合せず「未照合」として原表記を表示 |
| `outcome`欄に「生きている」「プレスのみ」等（列ずれの疑い） | 23件 | 状況「未整備」として扱い、案件ページに注意表示 |
| 個別イベント未登録の案件 | 23件 | 案件サマリーのみ表示 |
| 保有割合の構造化データなし | — | 要約文から抽出（60件）し「抽出値」と明示 |
| 推定AUMがソース間で不一致（例：3D ¥500B vs 4,423億円） | — | 出典付きで「推計」表示。一覧では非表示 |

### A-5. 再利用した資産／作り直した部分

| 再利用 | 作り直し・新設 |
|---|---|
| 全JSON（無変更）、`editorial.ts`の解釈、`decks.json`の資料URL、Decode・Frameworks・Standstill・League Tables・Advisors・Library・Watch の各ページ、Tailwind/React Router/lucide | データアクセス層（`src/api`）、ドメイン型（`src/domain`）、ヘッダー・フッター・横断検索、ホーム、企業一覧・詳細、活動家一覧・詳細、案件一覧・詳細、動向、市場統計、プロキシー助言会社 |

---

## B. 新サイトマップ

```
ホーム /
├─ 動向 /activity                       … 共通フィード（?cat= で切替）
│   ├─ 全件アップデート      /activity
│   ├─ 売買動向              /activity?cat=holding
│   ├─ 要求・提案動向        /activity?cat=demand
│   ├─ 企業対応              /activity?cat=response
│   └─ 株主総会・結果        /activity?cat=result
├─ 企業 /companies ─────────── 企業詳細 /companies/:ticker
├─ 活動家 /activists ────────── 活動家詳細 /activists/:id   （旧 /activists/oasis 等は自動転送）
├─ 案件 /cases ──────────────── 案件詳細 /cases/:campaignId （旧 /cases/3d-fujisoft 等は自動転送）
├─ 分析
│   ├─ 市場統計              /intelligence（データ品質表 #quality を含む）
│   ├─ プロキシー助言会社    /proxy-advisors, /proxy-advisors/:id   ← 新設
│   ├─ スタンドスティル      /standstill, /standstill/:id
│   ├─ リーグテーブル        /league-tables
│   ├─ アドバイザー          /advisors, /advisors/:slug
│   └─ 脆弱性スコア（β）     /vulnerability
├─ Decode
│   ├─ Decode記事 /decode, /decode/:slug
│   ├─ 10の問い / 案件類型 / 市場構造 / 日本と海外  /frameworks/*
├─ 検索 /search?q=  （全ページで ⌘K / Ctrl+K）
└─ その他：資料 /library・ウォッチ /watch・About /about（#data）・購読 /subscribe
```

**判断したこと**
- 「企業・活動家・案件」はドロップダウンに入れず第1階層に並べた（データベースの3つの入口を常に見せるため）。
- Standstill・League Tables・Vulnerability・アドバイザーは「分析」配下へ。Japan vs Global は性質上ナレッジなので「Decode」配下へ。
- 売買動向・要求動向は独立ページではなく、同じイベントデータを区分で絞ったビュー（URLは `?cat=`）。

**主要な遷移**
企業詳細 ⇄ 活動家詳細（主体名・企業名はすべてリンク）／企業詳細 → 案件詳細（主体別ブロック）／案件詳細 → 企業詳細（「他に◯件の案件」バー）／要求タグ → `/cases?tag=` ／要求類型 → `/cases?demand=` ／動向の各行 → 案件詳細の該当イベント（`#ev-ID`）／構造図の点 → 該当イベント。

---

## C. UI設計

### 共通の設計原則

- **4区分の文法**：すべてのイベントを「保（保有行動）・要（要求・働きかけ）・対（企業対応）・結（結果）」の色付き記号で表示。ページをまたいで同じ記号・色。
- **構造図（StructureLanes）**：4区分×時間軸の帯グラフ。企業・活動家・案件の各詳細とホームに配置。点を選ぶと該当イベントへ移動。日付が月・年単位のものは白抜き。
- **データの性質ラベル**：`抽出値`（要約文から抽出した保有割合）・`推計`（AUM）・`編集部解釈`（10の問い等）・`未照合`（名寄せ未確認）。データがないところは「未整備」「未公表／未整備」と書き、空欄や架空値にしない。
- **デザイン**：白基調、文字は Zen Kaku Gothic New（見出し）＋ Noto Sans JP（本文）、数値は等幅数字。ブランド色（深緑 #0D6B5E）はリンク・選択状態に限定。PCは表、スマホはカード／縦積み。KPIカードは使わず、件数は文中・表中に置く。

| 画面 | 目的 | ファーストビュー | 主要セクション | フィルタ・操作 | 参照API |
|---|---|---|---|---|---|
| ホーム | 数秒で「今何が起きているか」を掴み、目的の企業・活動家へ飛ぶ | 見出し＋横断検索＋よく見られる入口、4区分の件数、2020年以降の構造図 | 最新の動き（8件）、進行中案件の多い活動家、複数主体が関与する企業、要求類型から探す、解説付きの案件、Decode | 検索サジェスト、区分→動向、類型→案件 | `getAllEvents` `queryActivists` `queryCompanies` `queryCases` |
| 企業一覧 | 対象企業のスクリーナー（1社1行） | 件数・基準日・固定フィルタバー | 表：企業／関与主体／直近公表保有割合（抽出値）／主な要求類型／案件数（進行中）／最終更新 | 名前・コード、活動家、要求類型、進行状況、上場、直近更新、並び替え（すべてURL保持） | `getCompanies` |
| 企業詳細 | その企業に「誰が・何を・どうなったか」を1ページで | 社名・コード・市場、関与主体と保有割合、案件数、要求、最終更新、構造図 | 概要（主体別キャンペーン）／保有（チャート枠＋保有イベント表）／時系列（区分・主体・順序切替）／議案・議決権（議案表＋ISS/GL 2カラム）／要求と結果（要求・対応・結果の3列）／資料・類似案件 | ページ内ナビ、時系列の絞り込み、構造図→イベント | `getCompanyDetail` `getRelatedCases` |
| 活動家一覧 | グループ単位で比較 | 「アクティビスト／買収者・PE・創業家も含む」切替 | 表：活動家／スタイル／拠点／案件（進行中）／関与企業数／主な対象企業／主な要求類型／最終更新 | 名前、要求類型、並び替え | `getActivists` |
| 活動家詳細 | 行動特性を理解する | プロフィール、属性表（推計AUMは出典付き）、構造図 | 進行中の案件／過去の案件／時系列／要求と手法の傾向（類型別件数・イベント内訳・編集部の典型的打ち手）／関係する法人（Vehicleマスタ＋未照合表記）／資料 | 類型→該当案件、企業名→企業詳細 | `getActivistDetail` |
| 案件一覧 | 「どんな活動が行われたか」を探す（同一企業でも主体ごとに1行） | 要求類型チップ（件数付き） | 表：案件（企業×主体・解説見出し）／要求／期間／状況・直近の結果／イベント数・資料数 | キーワード、活動家、状況、直近更新、解説付き、並び替え、`tag` `demand` `ticker` | `getCases` |
| 案件詳細 | 1キャンペーンの経緯と解釈 | 企業×主体、提出主体の照合状態、状況・期間、要求、「同じ企業の他案件」バー、構造図 | 時系列（親イベント→個別要求を展開）／議案／解釈（10の問い・作成日・今後の論点） ＋ サイド：資料・案件類型・近い案件・データの注意 | 旧slug自動転送、`#ev-ID`への直接遷移 | `getCaseDetail` `getRelatedCases` |
| 動向 | 保有・要求・対応・結果を横断して日付順に追う | 区分タブ（件数付き） | 月ごとの見出し＋イベント列（60件ずつ追加表示） | キーワード、主体、要求類型、年、重要のみ、企業（URL保持） | `getActivityFeed` |

**1文書・複数要求（親→子）**：イベントの分類タグから個別要求を生成し、行の「個別要求 n件・詳細」を開くと子要求が並ぶ。現データは要求本文の分解がないため「分類タグ由来」と明示。

**3件の検証結果**

| 検証項目 | 3D×サッポロHD | Oasis×フジテック | 3D×富士ソフト |
|---|---|---|---|
| 法的主体→グループ接続 | `3D Investment Partners Pte. Ltd.` とマスタ照合済 | `Oasis Management Company Ltd.` 照合済 | 原表記 `3D Investment Partners` で照合済 |
| 企業単位の統合 | 1主体・1案件 | オアシス＋内山一族（対抗提案）を主体別に表示 | 3D・KKR・ベインを主体別に表示 |
| 1文書に複数要求 | 2023.04 公開資料 → 資本効率・事業売却の2件 | 2022.05 キャンペーン → 取締役・メディアの2件 | 2022.12 プロキシーファイト → 取締役・MBO／非公開化の2件 |
| 時系列（保有・要求・対応・結果） | 8件。保有15.97%（抽出値）、2025.03.28総会否決、2025.12不動産売却 | 5件。2023.02.24 臨時総会でOasis候補4名選任 | 7件（3主体合計）。2025.02.20 TOB成立 |
| 相互遷移 | 企業⇄活動家⇄案件すべてリンク | 同左 | 同左 |
| 資料・出典 | 3件 | 9件（日英サイト・資料・書簡） | 案件ページに資料あり |
| 議決権 | 第4号議案（賛成29.38%・否決）とISS推奨を表示（要件定義書の記載例。原資料未照合と明示） | 未整備 | 未整備 |

不足している情報（サッポロHDの保有発覚日 2022-11-07、各総会の議案単位データ等）は創作していません。

---

## 実装の構成（新規・変更ファイル）

```
src/domain/types.ts        ドメイン型（ActorGroup / LegalEntity / Campaign / ActivityEvent / Company / Proposal …）
src/domain/taxonomy.ts     要求類型の階層、イベント類型の正規化ルール、結末の正規化、主体区分、簡易表記、旧ID対応表
src/domain/dates.ts        日付精度付きのパース・整形
src/domain/build.ts        アダプタ：ADB JSON → 正規化ストア（名寄せ・抽出・データ品質集計）
src/api/index.ts           データアクセス層（getCompanies / getCompanyDetail / getActivists / getActivistDetail /
                           getCases / getCaseDetail / getActivityFeed / getRelatedCases / searchAll / getMarketStats …）
src/hooks/useAsync.ts      非同期取得フック（将来API化してもページ側は不変）
src/components/px/*        UI部品（ui.tsx / EventList / StructureLanes / ChartSlot）
src/components/layout/*    Header（新IA）・Footer・Layout・SearchDialog（⌘K）
src/pages/                 Home / Companies / CompanyDetail / Activists / ActivistDetail / Cases / CaseDetail を全面改修、
                           Activity / Search / Intelligence / ProxyAdvisors を新設、旧ページは型エラー修正と導線修正のみ
src/data/group_profiles.json   Proxia_DB（アクティビスト）.xlsx の12社分（簡易表記・推定AUM・代表者・説明）
src/data/proxy_advisors.json   Proxia_DB（プロキシー助言会社）.xlsx の2社
src/data/proposals.json        議案・推奨のシード（サッポロHD 1件。要件定義書v1.1の記載例、confidence=B）
```

**要求分類の対応（既存コードは削除せず、階層だけ追加）**

| 新カテゴリ | 既存コード | 備考 |
|---|---|---|
| 株主還元 | BUYBACK | |
| 資本政策 | CAPEFF | |
| 事業ポートフォリオ | DIVEST, SPINOFF | |
| M&A・支配権 | PRIVATIZE, POISONPILL | |
| ガバナンス | BOARD, ESG | |
| 上場構造 | PARENT_SUB | |
| 活動手法 | MEDIA | 要求内容ではなく手法のため区別（破線表示） |
| その他 | OTHER | |
| （未設定）経営改革 | — | 利益率改善・経営陣交代などのコードを今後追加 |

## 未決事項（次に決めたいこと）

1. イベントの「公表日・提出日」列の追加（現データはイベント日のみ）。
2. 要求（子）と企業対応・結果の個別ひも付け（現在は案件単位の並置）。
3. 38件の未照合vehicle表記の名寄せ確認。
4. 結末欄の列ずれ23件の修正（元Excel側）。
5. 推定AUMの算出方法・出典の統一（要件定義書8章 No.3）。
6. 類似案件の判定基準（現在は要求類型一致×2点、案件類型一致×3点、同一活動家＋1点で3点以上）。
