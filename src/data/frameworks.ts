export interface TenQuestion {
  id: number;
  q: string;
  body: string;
  exampleCase?: string;
}

export const tenQuestions: TenQuestion[] = [
  {
    id: 1,
    q: 'なぜ今なのか？',
    body: 'タイミングは偶然ではない。前提として、市場サイクル、規制環境（PBR改革・ガバナンスコード）、対象企業のIRスケジュール（決算・中計発表）、競合活動家の動き、を重ねて読む。タイミングを「選ばれた」と理解することで、次のイベントが見えてくる。',
    exampleCase: 'Oasis × 花王：コーポレートガバナンス改革の外部圧力が最も効く局面を選択',
  },
  {
    id: 2,
    q: 'なぜその企業なのか？',
    body: '活動家は「投資余地」ではなく「勝てる構造」を選ぶ。創業家比率、政策保有株比率、外国人比率、ESG点数、議決権助言会社のスタンス、ホワイトナイト候補の有無、を組み合わせて読む。「なぜ狙われたか」を理解できれば、次の対象も見えてくる。',
    exampleCase: '花王：外国人持株30%超、創業家持株ゼロ、政策保有株整理済みという「守りの薄い」構造',
  },
  {
    id: 3,
    q: 'なぜその要求なのか？',
    body: '表向きの要求（「増配を」「資本効率を」）と本当の狙いはしばしば異なる。要求の建前（レトリック）と本命（実際に求めているもの）を区別する。建前を理解することで、企業側の返答の「十分性」が判断できる。',
    exampleCase: 'Elliott × 豊田自動織機：「公正価格」という建前の下での価格交渉が本命',
  },
  {
    id: 4,
    q: '本当の狙いはどこか？',
    body: '個別案件の財務改善か、ファンド全体のマーケティング（次のLP獲得）か、特定ステークホルダーへの政治的シグナルか。Oasis × 花王の本当の狙いが「シンボリックな勝利によるブランド形成」である可能性を、この問いが示す。',
    exampleCase: 'Oasis × 花王：財務改善より「日本最大の消費財企業を変えた」という実績が本質',
  },
  {
    id: 5,
    q: '市場は何を誤解しているか？',
    body: 'メディアと個人投資家が共有しがちな単純化（「ハゲタカ vs 正義」「PBR1倍」）の何を捨象しているか。誤解を特定することで、案件の真の論点が浮かび上がる。',
    exampleCase: 'PBR1倍割れ = 自社株買い、という単純化：資本コスト・配分・ガバナンスの3軸を無視',
  },
  {
    id: 6,
    q: '経営側は何を恐れているか？',
    body: '経営側のディフェンスは、必ずしも「提案を否決すること」ではない。本当の懸念は、特定取締役の評判、特定事業の暴露、IPOプロセスへの影響、等多層的。経営側の恐れを理解すると、彼らの行動が予測できる。',
    exampleCase: '花王経営陣：Oasisへの対応が「他アクティビストを招く先例」になることを恐れている',
  },
  {
    id: 7,
    q: 'この案件は変革型か、金融工学型か？',
    body: '変革型（事業構造を変える）／金融工学型（資本構造を変える）／象徴型（ブランド形成）／イベントドリブン型（特定イベントへの賭け）の4類型で位置付ける。類型を誤ると、成功の定義と評価軸がずれる。',
    exampleCase: 'Elliott × 豊田自動織機：純粋な金融工学型 + MBO誘発型（事業変革は求めていない）',
  },
  {
    id: 8,
    q: '海外で言うと何系統の案件か？',
    body: 'Trian × P&G、Pershing × ADP、Elliott × AT&T、Cevian × ABB等、海外の代表的プレイブックとの対応関係を見る。海外での結末を知ることで、日本案件の「次の一手」が推定できる。',
    exampleCase: 'Oasis × 花王 ≒ Trian × P&G：消費財巨人 + 変革型 + 取締役会へのアクセス要求',
  },
  {
    id: 9,
    q: '次に起こりうるイベントは何か？',
    body: 'AGM／EGM／公開書簡／追加デック／ISS推奨／会社側カウンタープレゼン／ホワイトナイト登場、等のシーケンスを想定する。イベントシーケンスを先読みすることが、「次の一手まで見える」体験の核心。',
    exampleCase: '花王 × Oasis：2026年6月AGM → ISS推奨 → 会社側自社株買い発表（可能性）という流れ',
  },
  {
    id: 10,
    q: 'この案件が他社へ波及するならどこか？',
    body: '同業界・同類型の他社（特にPBR・ROE・ネットキャッシュが類似）へのコンタジョン経路を読む。1つの案件が「前例」として他の投資家・他の企業の行動を変える波及効果を見落とすと、全体構造が掴めない。',
    exampleCase: 'Elliott × 豊田自動織機：トヨタG系・その他グループ系MBOへの価格交渉基準の波及',
  },
];

export type CaseTypologyKey =
  | '変革型'
  | '金融工学型'
  | '象徴型'
  | 'イベントドリブン型'
  | 'ガバナンス型'
  | '親子上場解消型'
  | 'MBO誘発型';

export interface CaseTypology {
  key: CaseTypologyKey;
  en: string;
  description: string;
  characteristics: string[];
  examples: string[];
  timeHorizon: '短期（〜1年）' | '中期（1-3年）' | '長期（3年〜）';
  returnDriver: string;
}

export const caseTypologies: CaseTypology[] = [
  {
    key: '変革型',
    en: 'Transformational',
    description: '事業構造・経営方針・ポートフォリオの根本的な変革を求める。最も時間がかかるが、波及効果が大きい。',
    characteristics: ['長期的なエンゲージメント', '取締役会へのアクセス要求', '中期計画の抜本的見直し'],
    examples: ['花王 × Oasis', 'P&G × Trian（米）', '東洋建設 × YFO'],
    timeHorizon: '長期（3年〜）',
    returnDriver: '企業価値の根本的向上',
  },
  {
    key: '金融工学型',
    en: 'Financial Engineering',
    description: '資本構造・資本配分の最適化を求める。自社株買い、配当増、ネットキャッシュの解放等が主な手段。',
    characteristics: ['具体的な数値目標', '比較的短期のエグジット', 'ISSサポートを取りやすい'],
    examples: ['Elliott × 豊田自動織機', '味の素 × Palliser（一部）'],
    timeHorizon: '短期（〜1年）',
    returnDriver: '資本効率改善による株価上昇',
  },
  {
    key: '象徴型',
    en: 'Symbolic',
    description: 'ファンド自体のブランド形成・次のLPへの訴求が目的の一部。「勝てる」案件を「見せる」効果を重視。',
    characteristics: ['メディア戦略の重要性', '専用キャンペーンサイト', 'LP向けトラックレコード形成'],
    examples: ['Oasis × 花王（象徴型の側面）', 'Oasis × フジテック'],
    timeHorizon: '中期（1-3年）',
    returnDriver: '象徴的勝利＋直接的リターン',
  },
  {
    key: 'イベントドリブン型',
    en: 'Event-Driven',
    description: '特定のM&Aイベント（TOB、MBO、スピンオフ等）を引き起こすことを目的とする。イベント後は撤退。',
    characteristics: ['比較的短期', 'M&Aアービトラージ的', '明確な出口設計'],
    examples: ['養命酒製造 × 湯沢（旧村上系）', '富士ソフト × 3D Investment（一部）'],
    timeHorizon: '短期（〜1年）',
    returnDriver: 'M&Aプレミアム獲得',
  },
  {
    key: 'ガバナンス型',
    en: 'Governance',
    description: '取締役会構成・意思決定プロセス・情報開示の改善を求める。ESGとの親和性が高い。',
    characteristics: ['取締役選任議案への反対', 'ESG開示改善', '独立性の要求'],
    examples: ['東洋建設 × YFO（ガバナンス型の側面）', 'Cevian × ABB（欧州）'],
    timeHorizon: '中期（1-3年）',
    returnDriver: '経営改善によるマルチプル向上',
  },
  {
    key: '親子上場解消型',
    en: 'Parent-Child Listing Dissolution',
    description: '親子上場構造の解消（完全子会社化または独立）を求める。JPX・東証の親子上場改革方針と合致。',
    characteristics: ['少数株主保護の観点', 'TOBプレミアム交渉', '東証の改革方針追い風'],
    examples: ['豊田自動織機 × Elliott（一部）', 'トヨタグループ系全般'],
    timeHorizon: '短期（〜1年）',
    returnDriver: '完全子会社化プレミアム',
  },
  {
    key: 'MBO誘発型',
    en: 'MBO-Inducing',
    description: 'MBO・非公開化を誘発または価格を引き上げる。既存のMBO案件に参入して価格交渉することも含む。',
    characteristics: ['TOB価格交渉', '公正性意見への異議', '少数株主の代弁'],
    examples: ['Elliott × 豊田自動織機', '3D Investment × 富士ソフト'],
    timeHorizon: '短期（〜1年）',
    returnDriver: 'TOBプレミアム＋価格引き上げ分',
  },
];
