import type { ConfidenceLevel } from './activists';

export type CaseTypology =
  | '変革型'
  | '金融工学型'
  | '象徴型'
  | 'イベントドリブン型'
  | 'ガバナンス型'
  | '親子上場解消型'
  | 'MBO誘発型';

export type CaseTag = 'BUYBACK' | 'CAPEFF' | 'BOARD' | 'PRIVATIZE' | 'DIVEST' | 'ESG' | 'MEDIA' | 'SPINOFF';

export type CaseOutcome = '継続中' | 'TOB成立' | '撤退' | '合意' | '係争中';

export interface NextEvent {
  date: string;
  label: string;
  probability: '確実' | '高' | '中' | '低';
}

export interface TimelineEvent {
  date: string;
  type: '5%報告' | '公開書簡' | 'プレゼン' | '会社側声明' | 'TOB' | 'AGM' | 'EGM' | '訴訟' | '報道' | '合意';
  summary: string;
  sourceUrl?: string;
  importance: 'major' | 'minor';
}

export interface Case {
  slug: string;
  activistId: string;
  targetName: string;
  targetTicker: string;
  title: string;
  subtitle: string;
  publishedAt: string;
  updatedAt?: string;
  typology: CaseTypology[];
  tags: CaseTag[];
  outcome: CaseOutcome;
  confidence: ConfidenceLevel;
  aumDeployedOku: number;
  targetMarketCapOku: number;
  decks: { label: string; url: string; lang: 'JP' | 'EN' }[];
  nextEvents: NextEvent[];
  summary: string;
  tenQuestions: { q: string; a: string }[];
  timeline: TimelineEvent[];
  stakeholders: {
    label: string;
    role: string;
    stance: 'pro' | 'anti' | 'neutral' | 'unknown';
    description: string;
  }[];
  relatedCases: string[];
  sources: { label: string; url: string }[];
}

export const cases: Case[] = [
  {
    slug: 'oasis-kao',
    activistId: 'oasis',
    targetName: '花王',
    targetTicker: '4452',
    title: '花王 × Oasis：「A Better Kao」が示す、改善余地ではなく象徴性の戦い',
    subtitle:
      '1,000億円超の投資の本当の意味は、財務改善でなく「日本の最も難しい相手を変えられる」というブランド形成にある',
    publishedAt: '2026-04-15',
    updatedAt: '2026-05-01',
    typology: ['変革型', '象徴型'],
    tags: ['CAPEFF', 'BUYBACK', 'MEDIA', 'ESG'],
    outcome: '継続中',
    confidence: 'A',
    aumDeployedOku: 1000,
    targetMarketCapOku: 24000,
    decks: [
      { label: 'A Better Kao Presentation (EN) 2025-02-26', url: 'https://abetterkao.com', lang: 'EN' },
      { label: 'Oasis 公開書簡 花王取締役会宛 2026-04-01', url: '#', lang: 'JP' },
      { label: '花王 IR 反論声明 2026-04-15', url: '#', lang: 'JP' },
    ],
    nextEvents: [
      { date: '2026-06-25', label: '花王AGM', probability: '確実' },
      { date: '2026-05下旬', label: 'ISS議案推奨レポート', probability: '高' },
      { date: '2026-Q3', label: '会社側自社株買い発表', probability: '中' },
    ],
    summary:
      'Oasisが花王に1,000億円超を投じた本質は、ROE改善（財務）でも親子上場解消（構造）でもなく、「日本最大の消費財企業を変革できる」というシンボリックな勝利を狙う、ブランド形成戦略である。',
    tenQuestions: [
      {
        q: 'なぜ今なのか？',
        a: '花王はROEが7%台で推移し、配当性向は高いが自社株買いは限定的。コーポレートガバナンス改革が外部圧力で進む局面で、消費財セクターでの「シンボリックな勝利」を狙うタイミングとして2024年末が選ばれた。PBRが1倍を下回る水準での参入は、財務的にも守りやすいエントリーポイントだった。',
      },
      {
        q: 'なぜ花王なのか？',
        a: '花王は日本最大の消費財メーカーだが、外国人持株比率は30%超と外部圧力を受けやすい構造。創業家の持株は実質ゼロ、政策保有株も整理済みで、「守る盾」が少ない。ISS・グラスルイスも資本効率改善を推奨しやすい財務指標が揃っており、「勝てる構造」として選ばれた可能性が高い。',
      },
      {
        q: 'なぜその要求なのか？',
        a: '表向きの要求（ROE改善、自社株買い、ESG情報開示）は、個別の財務改善というより「変革への意思を示させること」が本命。Oasisが花王に対して「日本でも変革できる」実績を作れれば、次のLPへの売り込みとファンドのブランド価値が向上する。',
      },
      {
        q: '本当の狙いはどこか？',
        a: 'これは推測だが：Oasisにとって花王案件は「変革型の象徴的勝利」を日本で積み上げるブランド形成戦略の一環。実際の財務リターンより、「日本最大の消費財企業を動かした」という実績がLP獲得・ファンドレイズに直結する。花王がどこまで応えても、Oasisは「勝った」と言える状況を設計している。',
      },
      {
        q: '市場は何を誤解しているか？',
        a: '多くの報道が「Oasis vs 花王の対立」という構図で描くが、これは誤解。正確には「花王が自発的に変革できるか否か」のストレステストであり、Oasisはその触媒に過ぎない。花王が先手を打てば、Oasisは「我々の要求が通った」として撤退できる。市場はこのゲーム理論的構造を見落としている。',
      },
      {
        q: '経営側は何を恐れているか？',
        a: '経営側の真の懸念は「Oasisへの対応が先例になること」。花王がOasisの要求を一部でも呑めば、「花王を変えられた」という前例が他のアクティビストを招く。逆に全否定すればAGMでの議決権行使に影響が出る。経営側はこのジレンマを国際的なIR活動で解こうとしているが、有効な答えはまだ見えていない。',
      },
      {
        q: 'この案件は変革型か、金融工学型か？',
        a: '変革型＋象徴型。純粋な財務工学（自社株買いでEPSを嵩上げする等）ではなく、事業ポートフォリオの見直しと経営のあり方そのものを問う「変革型」の側面が強い。さらに、その変革の「見せ方」に象徴的意味を持たせる「象徴型」が重なっている。',
      },
      {
        q: '海外で言うと何系統の案件か？',
        a: '米Trian × P&G (2017) が最も近い。P&Gも消費財の巨人で、Trianが5%超を取得してROI改善を求めた。最終的にはNelson Peltzが取締役に就任し、P&Gは変革を加速。花王案件も「取締役会へのアクセス」が焦点になる可能性が高い。',
      },
      {
        q: '次に起こりうるイベントは何か？',
        a: '2026年6月のAGMが主焦点。Oasisが株主提案を出すか、経営側の議案に対して反対票を集めるかが注目点。ISSがどう評価するかが先行指標。会社側は自社株買いの拡大や中期計画の前倒し発表で先手を打つ可能性がある（確度：中）。',
      },
      {
        q: 'この案件が他社へ波及するならどこか？',
        a: '資生堂（4911）、コーセー（4922）、ライオン（4912）等の消費財セクター、特にPBRが1倍以下でROEが低位安定している企業へのコンタジョン経路が考えられる。また花王のビューティケア部門の独立分離論が先行する場合、資生堂への「分割要求」の前例論として使われる可能性がある。',
      },
    ],
    timeline: [
      { date: '2024-10', type: '5%報告', summary: 'Oasis、花王株5%超取得を報告', importance: 'major' },
      { date: '2025-01', type: '報道', summary: '日経報道：Oasisが花王に改善要求の方針', importance: 'minor' },
      {
        date: '2025-02-26',
        type: 'プレゼン',
        summary: '「A Better Kao」プレゼン公開（英語版）、専用サイト開設',
        sourceUrl: 'https://abetterkao.com',
        importance: 'major',
      },
      {
        date: '2026-04-01',
        type: '公開書簡',
        summary: 'Oasis、花王取締役会宛の公開書簡を発表。AGMでの株主提案を示唆',
        importance: 'major',
      },
      {
        date: '2026-04-15',
        type: '会社側声明',
        summary: '花王IR、Oasisの提案に対する公式見解を発表。一部改善策に前向きな姿勢を示す',
        importance: 'major',
      },
      {
        date: '2026-05-10',
        type: '報道',
        summary: 'Bloomberg: ISSが花王のガバナンス改善要求を支持の可能性',
        importance: 'minor',
      },
    ],
    stakeholders: [
      { label: 'Oasis Management', role: 'アクティビスト', stance: 'pro', description: '主要株主（5%超）、変革要求の発起人' },
      { label: '花王取締役会', role: '経営側', stance: 'anti', description: '現経営体制の維持を基本姿勢とする' },
      { label: 'ISS（議決権助言）', role: '助言機関', stance: 'neutral', description: '資本効率改善要求に一定の支持を示す可能性' },
      { label: 'Glass Lewis', role: '助言機関', stance: 'neutral', description: '評価進行中' },
      { label: '外国人機関投資家（30%超）', role: '株主', stance: 'neutral', description: 'Oasisの要求に共鳴しやすい層' },
      { label: '国内機関投資家', role: '株主', stance: 'neutral', description: '長期的な変革に原則支持、急進的変更には慎重' },
    ],
    relatedCases: ['oasis-kyocera', 'elliott-p-and-g', 'trian-unilever'],
    sources: [
      { label: 'A Better Kao 公式サイト', url: 'https://abetterkao.com' },
      { label: '花王 IR / Investor Relations', url: 'https://www.kao.com/jp/corporate/investor-relations/' },
      { label: 'EDINET 大量保有報告書（Oasis）', url: 'https://disclosure.edinet-fsa.go.jp/' },
    ],
  },
  {
    slug: 'elliott-toyota-industries',
    activistId: 'elliott',
    targetName: '豊田自動織機',
    targetTicker: '6201',
    title: '豊田自動織機 MBO：Elliott が引き出した1,800円差は、何を意味するか',
    subtitle: 'トヨタGの非公開化を、グローバル価格交渉プレイブックに引き込んだ事例',
    publishedAt: '2026-02-20',
    typology: ['金融工学型', 'MBO誘発型'],
    tags: ['PRIVATIZE', 'CAPEFF'],
    outcome: '継続中',
    confidence: 'A',
    aumDeployedOku: 3500,
    targetMarketCapOku: 50000,
    decks: [
      { label: 'Elliott Perspectives on Toyota Industries (JP) 2025-12', url: '#', lang: 'JP' },
      { label: 'Elliott Response to MBO Announcement 2026-01', url: '#', lang: 'EN' },
    ],
    nextEvents: [
      { date: '2026-06', label: 'TOB条件最終決定・公告', probability: '確実' },
      { date: '2026-07', label: 'TOB開始', probability: '高' },
    ],
    summary:
      'Elliottが2025年12月の5%報告から3ヶ月で7.14%まで買い増し、当初18,800円のMBO価格を20,600円に引き上げさせた。日本のグループ系MBOに国際標準の価格交渉プレイブックを持ち込んだ事例。',
    tenQuestions: [
      {
        q: 'なぜ今なのか？',
        a: '豊田自動織機がフォークリフト不正問題でガバナンス不信を招いたタイミングで、トヨタGが非公開化の方針を打ち出した。Elliottはこの「混乱期」をエントリー機会として捉え、価格交渉に最も有利な局面で参入した。',
      },
      {
        q: 'なぜ豊田自動織機なのか？',
        a: 'トヨタGのコア部品メーカーかつ上場子会社というポジションは、親子上場解消の流れと非公開化価格交渉の両方に機会を提供する。外国人持株比率も高く、Elliottが大量取得しても監視が弱い構造だった。',
      },
      {
        q: 'なぜその要求なのか？',
        a: 'MBO価格に対する「公正性」への異議申し立ては、Elliottの得意とする交渉戦術。公開書簡で価格の不当安さを数値で示し、他の株主の「そういえばそうだ」感を引き出す手法が機能した。',
      },
      {
        q: '本当の狙いはどこか？',
        a: '最終的な価格引き上げによるキャピタルゲイン。Elliottは3,500億円超を投じており、1,800円の差は総計で数百億円のリターン差に相当。「日本企業の非公開化に国際基準を持ち込む」という戦略的意義も並存する。',
      },
      {
        q: '市場は何を誤解しているか？',
        a: '日本では「Elliottが高値を吊り上げた」という文脈で語られがちだが、国際的な視点では「日本のMBO価格設定が構造的に低かった」という問題を顕在化させた出来事として評価される。',
      },
      {
        q: '経営側は何を恐れているか？',
        a: 'トヨタGとしては「完全に応じること」と「完全に拒否すること」の両方に政治的コストがある。価格を上げれば「外資に屈した」という批判、据え置けば少数株主への受認義務違反リスクが生じる。',
      },
      {
        q: 'この案件は変革型か、金融工学型か？',
        a: '純粋な金融工学型＋MBO誘発型。事業変革や経営方針の転換を求めているわけではなく、既定のMBO価格に対してより高い対価を求める価格交渉に特化している。',
      },
      {
        q: '海外で言うと何系統の案件か？',
        a: 'Elliotの典型的なMBOプレミアム交渉案件。米国ではDell Technologies MBO（2013）へのCarl Icahnの介入が近い。公開市場での大量取得→公正性への異議→価格引き上げという定型プレイブック。',
      },
      {
        q: '次に起こりうるイベントは何か？',
        a: '2026年6月のTOB最終条件確定が焦点。Elliottが価格に満足すれば静かに撤収、満足しなければ反対意見を継続・法的手段も。少数株主へのスクイーズアウト比率と条件が最後の焦点になる。',
      },
      {
        q: 'この案件が他社へ波及するならどこか？',
        a: '親子上場解消が進む他のトヨタG系（豊田合成、愛三工業、アイシン等）、およびグループ系MBOを検討中の企業全般への波及を考えるべき。「価格交渉の国際基準」が適用される前例として機能する可能性がある。',
      },
    ],
    timeline: [
      {
        date: '2025-12-15',
        type: '5%報告',
        summary: 'Elliott、豊田自動織機株5%取得を大量保有報告書で開示',
        importance: 'major',
      },
      {
        date: '2026-01-10',
        type: '公開書簡',
        summary: 'Elliott、MBO価格18,800円は「著しく不十分」と公開書簡発表',
        importance: 'major',
      },
      {
        date: '2026-01-25',
        type: '5%報告',
        summary: 'Elliott、持株7.14%まで買い増しを開示',
        importance: 'major',
      },
      {
        date: '2026-02-10',
        type: '会社側声明',
        summary: 'トヨタ・豊田自動織機、TOB価格を20,600円に引き上げ発表',
        importance: 'major',
      },
      {
        date: '2026-03-05',
        type: '報道',
        summary: 'Bloomberg: Elliottが価格引き上げ後も持株維持継続',
        importance: 'minor',
      },
    ],
    stakeholders: [
      { label: 'Elliott Investment Management', role: 'アクティビスト', stance: 'pro', description: '7.14%株主、価格交渉の主導者' },
      { label: 'トヨタ自動車', role: '買収主体', stance: 'anti', description: 'MBO価格設定・引き上げの責任者' },
      {
        label: '豊田自動織機取締役会',
        role: '対象企業',
        stance: 'neutral',
        description: '独立取締役が価格の公正性を評価',
      },
      { label: '少数株主全般', role: '株主', stance: 'neutral', description: '価格引き上げの受益者' },
      { label: '第三者評価委員会', role: '評価機関', stance: 'neutral', description: '公正性意見の発行者' },
    ],
    relatedCases: ['murakami-yomeishu', '3d-fujisoft'],
    sources: [
      { label: '豊田自動織機 IR', url: 'https://www.toyota-industries.com/ir/' },
      { label: 'EDINET 大量保有報告書', url: 'https://disclosure.edinet-fsa.go.jp/' },
    ],
  },
  {
    slug: 'murakami-yomeishu',
    activistId: 'murakami',
    targetName: '養命酒製造',
    targetTicker: '2540',
    title: '養命酒：旧村上系の「湯沢」が示す、家族間で独立が始まった構造',
    subtitle: '野村幸弘（娘婿）の独立路線が露わに。湯沢への80億円貸付の意味',
    publishedAt: '2026-03-05',
    typology: ['イベントドリブン型', 'MBO誘発型'],
    tags: ['PRIVATIZE', 'CAPEFF'],
    outcome: '継続中',
    confidence: 'A',
    aumDeployedOku: 80,
    targetMarketCapOku: 380,
    decks: [],
    nextEvents: [
      { date: '2026-Q2', label: 'ツムラへの売却契約', probability: '確実' },
      { date: '2026-Q3', label: '湯沢の持株処理', probability: '高' },
    ],
    summary:
      '村上家の娘婿・野村幸弘が湯沢（旧シティインデックスキャピタル）を独立化させ、養命酒製造に79億円を投じて筆頭株主化。KKR交渉を打ち切らせ、ツムラへの売却を主導した。村上家ネットワーク内での「家族間独立」が公然化した転換点。',
    tenQuestions: [
      {
        q: 'なぜ今なのか？',
        a: '村上世彰が表舞台から退きつつある中で、家族内での役割再編が加速。野村幸弘が独立路線を歩む好機として、比較的規模の小さい養命酒製造案件を「独立した実績」として使った可能性がある。',
      },
      {
        q: 'なぜ養命酒製造なのか？',
        a: '時価総額380億円という小型で、KKR交渉が頓挫した後の空白期。旧村上ファンドの伝統的な「混乱期の奇襲」手法が機能しやすい構造。また製薬・健康分野での再編需要（ツムラ等）を見越した戦略性も。',
      },
      {
        q: 'なぜその要求なのか？',
        a: '直接的な要求ではなく、大量保有→交渉相手の変更（KKR排除・ツムラ誘導）という「設計」が主体。表明した要求より、水面下の交渉設計が本質。',
      },
      {
        q: '本当の狙いはどこか？',
        a: 'キャピタルゲインと、野村幸弘・湯沢の「独立したアクティビスト」としてのブランド確立。村上グループからの資金提供（貸付）を使いつつも、結果を「湯沢単独の成果」として示す設計が読み取れる。',
      },
      {
        q: '市場は何を誤解しているか？',
        a: '「旧村上ファンド系」と一括りにする報道が多いが、湯沢（野村幸弘）とレノ（村上世彰直系）は意思決定構造が異なりつつある。この独立化のプロセスを見落とすと、今後の動向を誤読する。',
      },
      {
        q: '経営側は何を恐れているか？',
        a: '養命酒製造経営陣は独自路線（上場継続、独立経営）の維持を望んでいたが、筆頭株主化により交渉力を失った。KKR案を選んでいた理由も「村上系への対抗」だった可能性が高い。',
      },
      {
        q: 'この案件は変革型か、金融工学型か？',
        a: 'イベントドリブン型。特定のM&Aイベント（KKR TOB崩壊→ツムラへの売却）を引き起こすことを目的とした戦術。事業変革への長期的関与は設計に含まれていない。',
      },
      {
        q: '海外で言うと何系統の案件か？',
        a: '小型M&Aターゲットへの乗り込み・入札プロセスの「設計者」として機能するパターン。米国のカール・アイカーン初期スタイル（M&Aアービトラージ）に近い。',
      },
      {
        q: '次に起こりうるイベントは何か？',
        a: 'ツムラとの売却契約締結が2026年Q2に確実視される。湯沢がその後どう持株を処理するか（全売却か保有継続か）が次の焦点。また「村上家内独立」の第2弾として、野村幸弘が次の案件に何を選ぶかが注目される。',
      },
      {
        q: 'この案件が他社へ波及するならどこか？',
        a: 'ツムラ（4540）が次の攻撃側になる可能性。また規模感の近い（時価総額300-500億円）老舗製造業・食品企業で、PBRが低く大株主が分散している企業が次の対象候補として入りやすい。',
      },
    ],
    timeline: [
      { date: '2025-11', type: '5%報告', summary: '湯沢（野村幸弘）、養命酒製造株の大量取得を開始', importance: 'major' },
      { date: '2025-12', type: '5%報告', summary: '湯沢、25%超の筆頭株主化を報告', importance: 'major' },
      { date: '2026-01', type: '報道', summary: 'KKRとの交渉が頓挫したと報道', importance: 'minor' },
      { date: '2026-02', type: '公開書簡', summary: '湯沢、ツムラとの交渉を推進するよう経営陣に要求', importance: 'major' },
      { date: '2026-03', type: '会社側声明', summary: '養命酒製造、ツムラとの協議を公表', importance: 'major' },
    ],
    stakeholders: [
      {
        label: '湯沢（野村幸弘）',
        role: 'アクティビスト',
        stance: 'pro',
        description: '筆頭株主（25%超）、売却先設計者',
      },
      { label: '養命酒製造経営陣', role: '対象企業', stance: 'anti', description: '独立経営維持を希望' },
      { label: 'ツムラ', role: '買収候補', stance: 'pro', description: '候補買収者、健康食品事業取得を狙う' },
      { label: 'KKR', role: '旧交渉相手', stance: 'unknown', description: '交渉から離脱' },
      { label: '村上世彰（レノ）', role: '資金提供者', stance: 'neutral', description: '79億円の貸付元とされる' },
    ],
    relatedCases: ['murakami-fujiHD', 'elliott-toyota-industries'],
    sources: [
      { label: '養命酒製造 IR', url: 'https://www.yomeishu.co.jp/ir/' },
      { label: 'EDINET 大量保有報告書', url: 'https://disclosure.edinet-fsa.go.jp/' },
    ],
  },
  {
    slug: '3d-fujisoft',
    activistId: '3d',
    targetName: '富士ソフト',
    targetTicker: '9749',
    title: '富士ソフト：3D Investment が KKR と Bain の対抗TOBを生んだ仕掛け',
    subtitle: 'アクティビストがM&A入札プロセス自体を作った、稀有な成功例',
    publishedAt: '2025-12-10',
    typology: ['変革型', 'MBO誘発型'],
    tags: ['PRIVATIZE', 'BOARD', 'DIVEST'],
    outcome: 'TOB成立',
    confidence: 'A',
    aumDeployedOku: 800,
    targetMarketCapOku: 5500,
    decks: [
      { label: '3D Investment 株主提案プレゼン 2024-02', url: '#', lang: 'JP' },
    ],
    nextEvents: [],
    summary:
      '3D Investment が2割超の筆頭株主として、KKRとBainの対抗TOBを誘発。最終8,800円→9,850円まで引き上げて完結。アクティビストが入札プロセス自体を設計した、日本では稀有なケース。',
    tenQuestions: [
      {
        q: 'なぜ今なのか？',
        a: '富士ソフトが創業者持株の整理と非公開化を内部で検討していたタイミングを掴んで参入。ITサービス業界での非公開化ニーズと、JFE系からの脱却を望む経営陣の意思が交差する局面だった。',
      },
      { q: 'なぜ富士ソフトなのか？', a: '時価総額5,500億円規模の中堅IT企業で、PBRが1倍前後。構造的に「非公開化のポテンシャル」が高く、かつKKR・Bain両者がITサービス業界に関心を持つタイミングと合致した。' },
      { q: 'なぜその要求なのか？', a: 'PE（私募株）へのM&A仲介を目的とした要求設計。「株主価値の最大化」という旗印の下で、入札プロセスを複数のPEが競合する形に設計した。' },
      { q: '本当の狙いはどこか？', a: 'TOB価格の最大化によるキャピタルゲイン。3D Investmentが2割超を保有していたため、TOB価格が上がるほど直接利益が増える。Bainの対抗TOBを引き出したことで、KKRの最初の提示価格より12%高い価格での決着に成功。' },
      { q: '市場は何を誤解しているか？', a: '「KKRがBainに勝った」と報道されたが、実際には「3D Investmentが入札を設計してKKRとBainを競わせた」が正確な描写。アクティビストが「売り手」として機能したことを見落とした報道が多かった。' },
      { q: '経営側は何を恐れているか？', a: '富士ソフト経営陣は当初KKRとの合意路線を歩んでいたが、3Dの反対で入札競争になった。経営陣はKKRとの長期的な関係強化を望んでいた側面があり、Bainの参入は想定外だった可能性がある。' },
      { q: 'この案件は変革型か、金融工学型か？', a: 'MBO誘発型。自ら変革を求めるのではなく、より高い買収価格を引き出すための「入札プロセス設計者」として機能した金融工学型の側面が強い。' },
      { q: '海外で言うと何系統の案件か？', a: 'William Ackman（Pershing Square）がADP買収を拒否して競合プロセスを設計しようとした案件に類似。ただし富士ソフト案件はより小型で、かつアクティビストが最終的に「価格引き上げ」という明確な成果を出した点で稀有。' },
      { q: '次に起こりうるイベントは何か？', a: '完了案件のため次のイベントはない。ただし3D Investmentが得たキャピタルゲインで次の日本案件に参入する可能性を注視する必要がある。' },
      { q: 'この案件が他社へ波及するならどこか？', a: 'ITサービス業界（NEC、富士通子会社群、中堅SIer）への波及を考えるべき。「IT企業の非公開化入札」という前例ができたことで、同業他社の株価にプレミアム期待が生じる可能性がある。' },
    ],
    timeline: [
      { date: '2023-06', type: '5%報告', summary: '3D Investment、富士ソフト株20%超取得を報告', importance: 'major' },
      { date: '2024-02', type: 'プレゼン', summary: '3D、株主提案プレゼンを公表。非公開化プロセスの開始を要求', importance: 'major' },
      { date: '2024-09', type: 'TOB', summary: 'KKR、8,800円でTOBを発表', importance: 'major' },
      { date: '2024-10', type: 'TOB', summary: 'Bain Capital、9,450円で対抗TOBを発表', importance: 'major' },
      { date: '2024-11', type: 'TOB', summary: 'KKR、最終価格9,850円でBain対抗に勝利', importance: 'major' },
      { date: '2025-02', type: '合意', summary: 'KKR TOB成立、富士ソフトの非公開化完了', importance: 'major' },
    ],
    stakeholders: [
      { label: '3D Investment Partners', role: 'アクティビスト', stance: 'pro', description: '筆頭株主（20%超）、入札プロセスの設計者' },
      { label: 'KKR', role: '買収者（勝者）', stance: 'neutral', description: '最終9,850円でTOB勝利' },
      { label: 'Bain Capital', role: '対抗買収者', stance: 'neutral', description: '9,450円で入札も敗退' },
      { label: '富士ソフト経営陣', role: '対象企業', stance: 'anti', description: '当初KKR単独路線を支持' },
    ],
    relatedCases: ['oasis-fujitech', 'yfo-toyo'],
    sources: [
      { label: '富士ソフト IR', url: 'https://www.fsi.co.jp/ir/' },
      { label: '3D Investment Partners 公式', url: 'https://www.3dipartners.com/' },
    ],
  },
  {
    slug: 'yfo-toyo',
    activistId: 'yfo',
    targetName: '東洋建設',
    targetTicker: '1890',
    title: '東洋建設 × YFO：任天堂創業家が3年で勝った「プロキシファイト＋TOB」',
    subtitle: 'ファミリーオフィスが建設業界に持ち込んだ、米国流アクティビズム',
    publishedAt: '2025-09-15',
    typology: ['変革型', 'ガバナンス型'],
    tags: ['BOARD', 'PRIVATIZE'],
    outcome: 'TOB成立',
    confidence: 'A',
    aumDeployedOku: 600,
    targetMarketCapOku: 1800,
    decks: [],
    nextEvents: [],
    summary:
      '山内ナンバーテン・ファミリーオフィスが、当初インフロニアの770円TOBに1,000円対抗→2022年6月のプロキシファイトで7名選任→2025年大成建設TOB成立まで導いた、日本では稀な「プロキシファイト勝利→ホワイトナイト誘致」パターン。',
    tenQuestions: [
      { q: 'なぜ今なのか？', a: 'インフロニアが770円という低廉な価格でTOBを提案した2022年が起点。YFOはこの「安値買収」に反対することで、東洋建設の真の価値（特に公共土木の技術力）を市場に示す機会と捉えた。' },
      { q: 'なぜ東洋建設なのか？', a: '公共インフラ工事の高い技術力と、低PBRのギャップが大きかった。大手建設会社（大成、清水、大林等）にとって戦略的意義があり、ホワイトナイトを誘致しやすい構造を持っていた。' },
      { q: 'なぜその要求なのか？', a: 'TOB価格への反対→株主提案による取締役選任→経営陣交代という段階的アプローチ。最終的に「独立した経営陣によるM&A入札プロセスの設計」という目標に向けた手段の選択。' },
      { q: '本当の狙いはどこか？', a: '大型建設会社へのM&A売却によるキャピタルゲイン。YFOは任天堂創業家の長期資産運用が目的であり、「高値でのバイアウト」が本来の目標だった。' },
      { q: '市場は何を誤解しているか？', a: '「ファミリーオフィスのアクティビズム」という珍しさに注目が集まりすぎた。本質は「3年をかけた価値実現」であり、日本のアクティビズムが「短期的な攻撃」ではなく「長期的な設計」に進化していることを示している。' },
      { q: '経営側は何を恐れているか？', a: 'インフロニア連合は「低価格で東洋建設を取れる」と過信していた。YFOの参入で入札競争になり、最終的にインフロニアが撤退するという誤算が生じた。' },
      { q: 'この案件は変革型か、金融工学型か？', a: '変革型＋ガバナンス型。単なる価格交渉ではなく、取締役会の交代（プロキシファイト）を通じた経営構造の変革から始まっている。最終的なM&Aも、変革された経営体制が主導した点が特徴的。' },
      { q: '海外で言うと何系統の案件か？', a: 'Starboard Value による Olive Garden（ダーデン・レストランツ）への11名取締役全員交代要求に類似。長期的・徹底的なプロキシファイトで経営権を実質掌握し、その後のM&Aを設計した点が共通。' },
      { q: '次に起こりうるイベントは何か？', a: '完了案件のため次のイベントはない。ただし大成建設による東洋建設の統合プロセスの進捗が注目される。' },
      { q: 'この案件が他社へ波及するならどこか？', a: '中堅建設・土木・インフラ企業（五洋建設、若築建設、東亜建設工業等）への波及可能性。また他のファミリーオフィスが「長期アクティビズム」の手法として採用するかが注目点。' },
    ],
    timeline: [
      { date: '2022-04', type: 'TOB', summary: 'インフロニア、770円でTOB発表', importance: 'major' },
      { date: '2022-05', type: 'TOB', summary: 'YFO（山内ナンバーテン）、1,000円で対抗TOB発表', importance: 'major' },
      { date: '2022-06', type: 'EGM', summary: '臨時株主総会にてYFO推薦取締役7名選任成功', importance: 'major' },
      { date: '2022-07', type: 'TOB', summary: 'インフロニア、TOBを撤退。YFO対抗TOBも成立せず', importance: 'minor' },
      { date: '2023-2025', type: '報道', summary: '新経営陣がM&A相手を探索', importance: 'minor' },
      { date: '2025-06', type: 'TOB', summary: '大成建設、東洋建設にTOBを発表', importance: 'major' },
      { date: '2025-09', type: '合意', summary: '大成建設TOB成立、東洋建設は大成グループに', importance: 'major' },
    ],
    stakeholders: [
      { label: 'YFO（山内ナンバーテン）', role: 'アクティビスト', stance: 'pro', description: '最大株主、プロキシファイトの主導者' },
      { label: '大成建設', role: '最終買収者', stance: 'neutral', description: 'ホワイトナイトとして最終的に勝利' },
      { label: 'インフロニア', role: '当初買収者', stance: 'anti', description: '770円TOBを提示も撤退' },
      { label: '東洋建設新経営陣', role: '対象企業', stance: 'pro', description: 'YFO推薦、M&Aプロセスを設計' },
    ],
    relatedCases: ['3d-fujisoft', 'oasis-kao'],
    sources: [
      { label: '東洋建設 IR', url: 'https://www.toyo-const.co.jp/ir/' },
    ],
  },
  {
    slug: 'palliser-ajinomoto',
    activistId: 'palliser',
    targetName: '味の素',
    targetTicker: '2802',
    title: '味の素 × Palliser：「Maximising Value」提案が照らす、半導体材料の隠れ価値',
    subtitle: 'ABF基板関連事業を別評価することの意味',
    publishedAt: '2026-04-05',
    typology: ['変革型', '金融工学型'],
    tags: ['DIVEST', 'CAPEFF', 'SPINOFF'],
    outcome: '継続中',
    confidence: 'A',
    aumDeployedOku: 500,
    targetMarketCapOku: 35000,
    decks: [],
    nextEvents: [
      { date: '2026-06', label: '味の素AGM', probability: '確実' },
      { date: '2026-Q3', label: 'ABF事業スピンオフ議論の公式化', probability: '中' },
    ],
    summary:
      'Palliser が味の素に対し、半導体ABF基板事業を別評価したスピンオフ提案を提示。アクティビストが日本の総合食品銘柄に半導体評価を持ち込む稀な事例。',
    tenQuestions: [
      { q: 'なぜ今なのか？', a: 'AI・半導体バブルの中で、味の素のABF（Ajinomoto Build-up Film）基板材料が半導体サプライチェーンの重要性を帯びた。食品企業として評価されている現在の株価は、半導体マテリアルとしての価値を十分に反映していないという議論が成立するタイミング。' },
      { q: 'なぜ味の素なのか？', a: 'ABF基板材料で世界的な独占的地位を持ちながら、株式市場では「食品会社」として評価されている。このミスバリュエーションが最も顕著な企業として選ばれた可能性が高い。' },
      { q: 'なぜその要求なのか？', a: 'スピンオフ・別評価提案は「現在の株価が実態を反映していない」という主張の最も直接的な形。ABF事業を分離すれば、半導体材料企業としてのマルチプルが適用され、企業価値が顕在化するという論理。' },
      { q: '本当の狙いはどこか？', a: 'ABF事業スピンオフ実現によるバリュエーション向上→キャピタルゲイン。ただしPalliserにとって、この案件は「日本の複合企業に半導体プレミアムを要求する」というグローバルな投資テーマの一部である可能性もある。' },
      { q: '市場は何を誤解しているか？', a: 'ABFの市場支配力が「味の素の一部門」として軽視されている。ABF基板材料は現実にIntel、NVIDIA等の主要半導体メーカーが採用しており、代替品がほぼ存在しないモノポリー的地位を持つ。' },
      { q: '経営側は何を恐れているか？', a: '「食品」と「マテリアルズ」の複合企業としての多角化戦略が否定されることへの懸念。ABFスピンオフは食品事業へのリソース集中を強制し、グローバル食品戦略に影響する可能性がある。' },
      { q: 'この案件は変革型か、金融工学型か？', a: '変革型＋金融工学型の混合。事業ポートフォリオの再編（変革）と、スピンオフによるバリュエーション解放（金融工学）の両側面を持つ。' },
      { q: '海外で言うと何系統の案件か？', a: 'Dan Loeb（Third Point）× Sony グループの映画事業スピンオフ要求（2013年）が近い。コングロマリットの特定事業を別評価させようとする「コングロマリット・ディスカウント解消型」の典型。' },
      { q: '次に起こりうるイベントは何か？', a: '2026年6月AGMでのPalliserの動向が焦点。株主提案か、議決権行使での圧力か。会社側がABF事業の別途IR・説明会を開催して「分離しなくても価値は伝わっている」と示すカウンター戦略も考えられる。' },
      { q: 'この案件が他社へ波及するならどこか？', a: 'TDK（6762）、日立化成（昭和電工マテリアルズ）等、電子材料と他事業を組み合わせる複合企業への波及可能性。「コングロマリット・ディスカウント解消」という投資テーマが他銘柄にも適用される可能性がある。' },
    ],
    timeline: [
      { date: '2026-03', type: '5%報告', summary: 'Palliser Capital、味の素株の大量取得を報告', importance: 'major' },
      { date: '2026-04-05', type: '公開書簡', summary: 'Palliser、「Maximising Value」提案書を公表。ABF事業の別評価を要求', importance: 'major' },
      { date: '2026-04-20', type: '会社側声明', summary: '味の素IR、Palliserの提案を「建設的に検討」と声明', importance: 'minor' },
    ],
    stakeholders: [
      { label: 'Palliser Capital', role: 'アクティビスト', stance: 'pro', description: '大量株主、スピンオフ提案の発起人' },
      { label: '味の素取締役会', role: '経営側', stance: 'neutral', description: '「建設的に検討」と表明' },
      { label: '外国人機関投資家', role: '株主', stance: 'neutral', description: 'ABF評価への関心が高い層' },
      { label: 'ISS・グラスルイス', role: '助言機関', stance: 'unknown', description: '評価進行中' },
    ],
    relatedCases: ['oasis-kao', 'elliott-toyota-industries'],
    sources: [
      { label: '味の素 IR', url: 'https://www.ajinomoto.com/ir/' },
      { label: 'EDINET 大量保有報告書', url: 'https://disclosure.edinet-fsa.go.jp/' },
    ],
  },
];

export const getCaseBySlug = (slug: string) => cases.find((c) => c.slug === slug);
