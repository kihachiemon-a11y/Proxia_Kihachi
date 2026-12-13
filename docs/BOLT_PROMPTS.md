# Bolt 投入用 指示文（v2 ベースからの続き）

前提：このリポジトリ（v2）を Bolt のプロジェクトとして取り込んだ状態から始めます。v2 で Priority 1（全体構造・中核UI）と Priority 2 の大半（動向・横断検索・回遊）は実装済みです。以下は**残りの作業**を、1回ずつ Bolt に貼り付けられる単位に分けたものです。

各ステップ共通のルール（毎回、指示の冒頭に貼ってください）：

```
【共通ルール】
- ページから src/data/*.json や src/lib/data-loader.ts を直接 import しない。必ず src/api/index.ts の関数を使う。必要な関数がなければ src/api に追加する。
- 元データ（src/data/*.json）は編集・削除しない。新しいデータは別ファイルで追加する。
- 架空の数値・日付・URLを入れない。ない値は「未整備」と表示する。推計は Prov kind="estimate"、要約からの抽出値は kind="extracted"、編集部の解釈は kind="editorial"、未照合は kind="unverified" を付ける。
- UI部品は src/components/px/ui.tsx（CatMark, StatusPill, DemandChip, DateText, DateRange, Prov, Missing, SourceLink, PageHeader, SectionTitle, Empty, DataNote, useFilters, Segmented, Bar）と EventList / StructureLanes / ChartSlot を使う。色は tailwind の px-* トークンのみ。
- フィルタ状態は useFilters で URL に保持する。
- 終了時に npm run typecheck / npm run build / npm run lint がエラー0であること。クリックしても何も起きないボタン・リンク（href="#" 等）を残さない。
```

---

## Step 0　取り込み確認（コード変更なし）

```
このプロジェクトを起動し、以下を確認して結果だけ報告してください。コードは変更しないでください。
1. npm install → npm run typecheck → npm run build がエラーなく完了するか
2. / , /companies/2501 , /activists/A004 , /cases/3d_sapporo_001 , /activity?cat=holding , /intelligence が表示されるか
3. /cases/3d-fujisoft が /cases/3d_fujisoft_001 に、/activists/oasis が /activists/A005 に転送されるか
4. ⌘K（Ctrl+K）で検索ダイアログが開き、「フジテック」で Enter すると /companies/6406 に移動するか
```
**完了条件**：4項目すべて OK。NG があれば内容を記録してから次へ。

---

## Step 1　イベントの「公表日・提出日」を扱えるようにする

**改修対象**：`src/domain/types.ts`（`ActivityEvent.publishedDate` は定義済み）、`src/domain/build.ts`、`src/components/px/EventList.tsx`、新規 `src/data/event_dates.json`

```
【目的】イベント発生日（報告義務発生日など）と公表日・提出日を区別して表示する。
【実装】
1. src/data/event_dates.json を新設：{ "_meta": {...}, "dates": [ { "eventId": "E0121", "publishedDate": "YYYY-MM-DD", "basis": "提出日|公表日|報道日", "source": "URL" } ] } 。初期値は空配列でよい（架空の日付を入れない）。
2. src/domain/build.ts で events を作る際、eventId が一致すれば publishedDate を parseFuzzyDate で設定する。
3. EventList の詳細展開部「公表・提出日 未整備」を、値があれば DateText で表示し basis を併記する。
4. 動向ページ（src/pages/Activity.tsx）に並び替え「イベント日順／公表日順」を追加（公表日がないものは末尾）。
【完了条件】event_dates.json に1件テスト値を手で入れると、該当イベントの詳細に公表日が出る。確認後テスト値は消す。
【動作確認】/activity と /cases/3d_sapporo_001 で詳細を開いて表示を確認。
```

---

## Step 2　要求と企業対応・結果の個別ひも付け

**改修対象**：新規 `src/data/demand_links.json`、`src/domain/types.ts`、`src/domain/build.ts`、`src/api/index.ts`、`src/pages/CompanyDetail.tsx`（Outcomes セクション）

```
【目的】「どの要求に、会社がどう対応し、どうなったか」を要求単位で示す（現在は案件単位の並置）。
【実装】
1. demand_links.json：{ "links": [ { "campaignId", "demandEventId", "tagCode", "responseEventIds": [], "resultEventIds": [], "assessment": "受入|一部受入|拒否|未対応|不明", "note", "source" } ] }。初期は 3d_sapporo_001 のみ、既存 events.json の範囲で確実に言えるものだけ入れる（例：DIVEST 要求 E…→ 2025.12 不動産売却 E… は「一部受入」と断定せず note に根拠を書く）。
2. types.ts に DemandLink 型、build.ts で読み込み、api に getDemandLinks(campaignId) を追加。
3. CompanyDetail の「要求と結果」で、リンクがある案件は「要求 → 対応 → 結果」を行ごとに表示。ない案件は現在の3列表示のまま。
【UI】assessment は事実ではなく編集判断なので Prov kind="editorial" を付ける。
【完了条件】/companies/2501#outcomes で要求ごとの行が出る。他社は従来表示のまま崩れない。
```

---

## Step 3　旧デザインのページを v2 デザインへ揃える（Priority 3）

対象：`Decode.tsx` `DecodeDetail.tsx` `Frameworks.tsx` `TenQuestions.tsx` `CaseTypology.tsx` `MarketStructure.tsx` `JapanVsGlobal.tsx` `Standstill.tsx` `StandstillDetail.tsx` `LeagueTables.tsx` `Advisors.tsx` `AdvisorDetail.tsx` `Library.tsx` `Watch.tsx` `Vulnerability.tsx` `About.tsx` `Subscribe.tsx`

1回に2〜3ページずつ依頼してください。

```
【目的】以下のページを v2 の見た目に揃え、データベースへの導線を足す。内容（文章・データ）は削除しない。
対象：src/pages/Decode.tsx, src/pages/DecodeDetail.tsx
【実装】
- ページ上部を PageHeader（crumbs付き）に置き換える。ishare-* / dark: クラスを px-* トークンに置換。
- DecodeDetail：relatedCases は lookup.campaign、relatedActivists は lookup.resolveActivistId で解決して、案件・企業・活動家へのリンク一覧を本文右に出す。本文中に出てくる企業名・活動家名のうち DB にあるものは CompanyLink / ActorLink にする（自動置換は誤リンクを避けるため、記事データに relatedTickers を追加して明示指定する方式）。
- 記事は Prov kind="editorial" を見出し横に表示。
- 旧 components/ui（CaseCard, DecodeCard, ActivistCard, Timeline）は使わない。不要になったら削除せず残す。
【完了条件】typecheck/build OK。/decode と /decode/japan-activism-2025-three-shifts から案件・活動家へ遷移できる。
```

（同じ型で、Frameworks系 → Standstill系 → LeagueTables/Advisors → Library/Watch → Vulnerability/About/Subscribe の順に繰り返す。Vulnerability は「β・参考値」の注記を残す。Standstill の caseSlug リンクは /cases/:slug のまま転送で動く。）

---

## Step 4　活動家比較・案件比較（Intelligence）

```
【目的】2〜4主体（または案件）を横に並べて比較する。
【実装】
1. 新規 src/pages/CompareActivists.tsx（/intelligence/compare/activists?ids=A004,A005）。
   比較項目：案件数・進行中・関与企業数、要求類型の分布（Bar）、イベント区分の内訳、直近1年のイベント数、代表的な対象企業。値はすべて api の既存関数から計算。AUM は推計表示のみで比較軸にしない。
2. 新規 src/pages/CompareCases.tsx（/intelligence/compare/cases?ids=...）：主体・企業・期間・要求・状況・イベント数・資料数を列比較し、StructureLanes を縦に並べる。
3. 活動家詳細・案件詳細に「比較に追加」ボタン（URLの ids に追加して比較ページへ遷移）。
4. Header の「分析」に2項目を追加、App.tsx にルート追加。
【完了条件】3D×オアシスの比較が表示され、各値が各詳細ページの値と一致する。
```

---

## Step 5　データソースのAPI化に備えた差し替え口

```
【目的】将来 Supabase / EDINET / Ishare API に切り替えても、ページを書き換えなくて済む状態を確認・補強する。
【実装】
1. src/api/index.ts の各関数の上に「入力・出力・将来のデータ源（EDINET/Ishare/手動）」を JSDoc で記載。
2. src/api/source.ts を新設し、ProxiaSource インターフェース（listCompanies, getCompany, listEvents …）と、現行の LocalJsonSource（src/domain/build.ts の store を返す）を定義。src/api/index.ts は ProxiaSource 経由で store を参照するよう変更。
3. 環境変数 VITE_DATA_SOURCE=local を既定とし、それ以外の値は未実装エラーを投げる（ダミー実装を作らない）。
4. React.lazy でページ単位のコード分割を入れ、ビルド時の 500kB 警告を解消する。
【完了条件】挙動が変わらないこと（Step 0 の確認項目がすべて OK）。dist のメインチャンクが 500kB 未満。
```

---

## Step 6　保有データ（EDINET 大量保有報告書）の受け皿

```
【目的】大量保有報告書の構造化データを入れたとき、そのまま「保有」セクションと売買動向に出せるようにする。今回は受け皿だけで、データは入れない。
【実装】
1. types.ts に HoldingFiling 型：{ id, edinetDocId, filerEntityId(LegalEntity.id), groupId, ticker, obligationDate, submitDate, shares, pctReported, pctExTreasury?, purpose?, jointHolders: string[], source }。
2. src/data/holdings.json（空配列）と build.ts の読み込み。groupId は LegalEntity 経由でのみ決め、未照合の提出者は groupId を空にして「未照合」表示。
3. 共同保有の二重計上防止：同一 edinetDocId は1回だけ数える。グループ合算は「共同保有報告書の合計値」を優先し、個別報告を足し合わせない。
4. CompanyDetail の保有表：holdings があればそれを優先し、報告義務発生日・提出日・保有割合（報告書記載値／自己株除き）を表示。なければ現行の抽出値表示。
5. 変動タグの自動判定（要件定義書 6.6.2）：初回＝新規5%超、増加＝買い増し、初の減少＝売り抜け開始、5%未満＝5%未満へ低下（「撤退」とは表示しない）。
6. ChartSlot に series を渡せる形にしておく（株価がない間は描画しない）。
【完了条件】holdings.json が空でも現行表示が変わらない。テスト用に1件入れると保有表と /activity?cat=holding に出る（確認後削除）。
```

---

## 確認用チェックリスト（各ステップ後）

- [ ] typecheck / build / lint エラー0
- [ ] PC（1440px）とスマホ（390px）で対象ページの表示を確認
- [ ] 企業⇄活動家⇄案件のリンクが切れていない（/companies/2501, /companies/6406, /companies/9749 を起点に確認）
- [ ] 「未整備」「抽出値」「推計」「編集部解釈」「未照合」の表示が消えていない
- [ ] 元の src/data/*.json に差分がない
