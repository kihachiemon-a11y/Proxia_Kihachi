export type MarketSegment = 'プライム' | 'スタンダード' | 'グロース' | '上場廃止';

export interface VulnerabilityFactors {
  pbr: number;
  roe: number;
  netCash: number;
  crossShare: number;
  conglomerate: number;
  founderFamily: number;
  parentSub: number;
  pastActivism: number;
  industryAvg: number;
}

export interface VotingProposal {
  title: string;
  proposer: 'company' | 'activist' | 'shareholder';
  result: 'passed' | 'rejected';
  forPercent: number;
  issRecommendation?: 'for' | 'against';
  glRecommendation?: 'for' | 'against';
}

export interface Company {
  ticker: string;
  nameJp: string;
  nameEn: string;
  marketSegment: MarketSegment;
  sector: string;
  industryCode: string;
  marketCapOku: number;
  pbr: number;
  roe: number;
  netCashRatio: number;
  crossShareRatio: number;
  founderFamilyRatio: number;
  isParentSub: boolean;
  parentCompany: string | null;
  segmentCount: number;

  vulnerabilityScore: number;
  vulnerabilityFactors: VulnerabilityFactors;

  pastActivists: string[];
  currentActivists: string[];
  defenseAdvisors: string[];

  agmDate: string;
  recentVotingResults: {
    year: number;
    proposals: VotingProposal[];
  }[];

  description: string;
  irUrl?: string;
}

function calcScore(f: VulnerabilityFactors): number {
  return Math.round(
    f.pbr * 20 + f.roe * 15 + f.netCash * 15 + f.crossShare * 10 +
    f.conglomerate * 10 + f.founderFamily * 5 + f.parentSub * 10 +
    f.pastActivism * 10 + f.industryAvg * 5
  );
}

const kaoFactors: VulnerabilityFactors = { pbr: 0.75, roe: 0.7, netCash: 0.5, crossShare: 0.6, conglomerate: 0.4, founderFamily: 0.1, parentSub: 0, pastActivism: 1.0, industryAvg: 0.7 };
const toyotaIndFactors: VulnerabilityFactors = { pbr: 0.9, roe: 0.6, netCash: 0.8, crossShare: 0.9, conglomerate: 0.5, founderFamily: 0.9, parentSub: 1.0, pastActivism: 1.0, industryAvg: 0.5 };
const yomeishuFactors: VulnerabilityFactors = { pbr: 0.4, roe: 0.3, netCash: 1.0, crossShare: 0.7, conglomerate: 0.2, founderFamily: 0.8, parentSub: 0, pastActivism: 1.0, industryAvg: 0.6 };
const fujisoftFactors: VulnerabilityFactors = { pbr: 0.5, roe: 0.5, netCash: 0.6, crossShare: 0.4, conglomerate: 0.6, founderFamily: 0.5, parentSub: 0, pastActivism: 1.0, industryAvg: 0.6 };
const toyoConstrFactors: VulnerabilityFactors = { pbr: 0.6, roe: 0.5, netCash: 0.9, crossShare: 0.5, conglomerate: 0.3, founderFamily: 0.2, parentSub: 0, pastActivism: 1.0, industryAvg: 0.5 };
const ajinomotoFactors: VulnerabilityFactors = { pbr: 0.65, roe: 0.65, netCash: 0.4, crossShare: 0.5, conglomerate: 0.7, founderFamily: 0.0, parentSub: 0, pastActivism: 1.0, industryAvg: 0.7 };

const shiseidoFactors: VulnerabilityFactors = { pbr: 0.6, roe: 0.3, netCash: 0.5, crossShare: 0.4, conglomerate: 0.6, founderFamily: 0.0, parentSub: 0, pastActivism: 0.2, industryAvg: 0.6 };
const takeda: VulnerabilityFactors = { pbr: 0.4, roe: 0.25, netCash: 0.3, crossShare: 0.2, conglomerate: 0.8, founderFamily: 0.0, parentSub: 0, pastActivism: 0.5, industryAvg: 0.5 };
const sonyFactors: VulnerabilityFactors = { pbr: 0.3, roe: 0.8, netCash: 0.3, crossShare: 0.3, conglomerate: 0.9, founderFamily: 0.0, parentSub: 0, pastActivism: 0.3, industryAvg: 0.5 };
const rakutenFactors: VulnerabilityFactors = { pbr: 0.5, roe: 0.15, netCash: 0.2, crossShare: 0.3, conglomerate: 0.9, founderFamily: 0.8, parentSub: 0, pastActivism: 0.2, industryAvg: 0.5 };
const hondaFactors: VulnerabilityFactors = { pbr: 0.7, roe: 0.6, netCash: 0.7, crossShare: 0.7, conglomerate: 0.5, founderFamily: 0.0, parentSub: 0, pastActivism: 0.4, industryAvg: 0.6 };
const kddiFac: VulnerabilityFactors = { pbr: 0.25, roe: 0.85, netCash: 0.2, crossShare: 0.6, conglomerate: 0.4, founderFamily: 0.0, parentSub: 0, pastActivism: 0.1, industryAvg: 0.3 };
const fastRetFac: VulnerabilityFactors = { pbr: 0.1, roe: 0.95, netCash: 0.1, crossShare: 0.1, conglomerate: 0.2, founderFamily: 1.0, parentSub: 0, pastActivism: 0.1, industryAvg: 0.4 };
const shinEtsuFac: VulnerabilityFactors = { pbr: 0.35, roe: 0.75, netCash: 0.8, crossShare: 0.4, conglomerate: 0.3, founderFamily: 0.6, parentSub: 0, pastActivism: 0.1, industryAvg: 0.4 };
const murataMfgFac: VulnerabilityFactors = { pbr: 0.3, roe: 0.75, netCash: 0.7, crossShare: 0.5, conglomerate: 0.3, founderFamily: 0.5, parentSub: 0, pastActivism: 0.1, industryAvg: 0.4 };
const keyenceFac: VulnerabilityFactors = { pbr: 0.1, roe: 1.0, netCash: 0.5, crossShare: 0.1, conglomerate: 0.2, founderFamily: 0.7, parentSub: 0, pastActivism: 0.0, industryAvg: 0.3 };

export const companies: Company[] = [
  {
    ticker: '4452',
    nameJp: '花王',
    nameEn: 'Kao Corporation',
    marketSegment: 'プライム',
    sector: '日用品・化粧品',
    industryCode: '3300',
    marketCapOku: 24000,
    pbr: 1.8,
    roe: 7.2,
    netCashRatio: 0.12,
    crossShareRatio: 0.18,
    founderFamilyRatio: 0.0,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 4,
    vulnerabilityScore: calcScore(kaoFactors),
    vulnerabilityFactors: kaoFactors,
    pastActivists: ['oasis'],
    currentActivists: ['oasis'],
    defenseAdvisors: ['adv_nishimura', 'adv_nomura', 'adv_ir_japan'],
    agmDate: '2026-06-25',
    recentVotingResults: [
      {
        year: 2025,
        proposals: [
          { title: '取締役選任（会社提案）', proposer: 'company', result: 'passed', forPercent: 71.3, issRecommendation: 'against', glRecommendation: 'for' },
          { title: '自社株買い拡大（Oasis提案）', proposer: 'activist', result: 'rejected', forPercent: 28.7, issRecommendation: 'for', glRecommendation: 'against' },
        ],
      },
    ],
    description: '日本最大の消費財・化粧品メーカー。Oasisによる「A Better Kao」キャンペーンが2024年以降継続中。ROE改善・資本効率向上・取締役会刷新が主要論点。',
    irUrl: 'https://www.kao.com/jp/corporate/investor-relations/',
  },
  {
    ticker: '6201',
    nameJp: '豊田自動織機',
    nameEn: 'Toyota Industries Corporation',
    marketSegment: 'プライム',
    sector: '機械・自動車',
    industryCode: '3200',
    marketCapOku: 45000,
    pbr: 0.7,
    roe: 6.8,
    netCashRatio: 0.35,
    crossShareRatio: 0.45,
    founderFamilyRatio: 0.32,
    isParentSub: true,
    parentCompany: 'トヨタ自動車',
    segmentCount: 5,
    vulnerabilityScore: calcScore(toyotaIndFactors),
    vulnerabilityFactors: toyotaIndFactors,
    pastActivists: ['elliott'],
    currentActivists: ['elliott'],
    defenseAdvisors: ['adv_morgan_stanley_mufg', 'adv_nagashima'],
    agmDate: '2026-06-20',
    recentVotingResults: [
      {
        year: 2025,
        proposals: [
          { title: 'MBO価格妥当性評価', proposer: 'activist', result: 'rejected', forPercent: 41.2, issRecommendation: 'for', glRecommendation: 'for' },
        ],
      },
    ],
    description: 'トヨタグループの主要製造会社。Elliottによるマネジメントバイアウト（MBO）価格への異議申し立てにより価格1,800円引き上げ。親子上場解消が最大論点。',
  },
  {
    ticker: '2540',
    nameJp: '養命酒製造',
    nameEn: 'Yomeishu Seizo Co., Ltd.',
    marketSegment: 'プライム',
    sector: '食品・飲料',
    industryCode: '3100',
    marketCapOku: 350,
    pbr: 0.5,
    roe: 3.2,
    netCashRatio: 0.65,
    crossShareRatio: 0.22,
    founderFamilyRatio: 0.28,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 2,
    vulnerabilityScore: calcScore(yomeishuFactors),
    vulnerabilityFactors: yomeishuFactors,
    pastActivists: ['murakami'],
    currentActivists: ['murakami'],
    defenseAdvisors: ['adv_tmi', 'adv_daiwa'],
    agmDate: '2026-06-18',
    recentVotingResults: [],
    description: '薬用酒の老舗メーカー。村上系ファンド（湯沢・レノ）が長期保有し、ツムラによる買収交渉が進行中。過剰なネットキャッシュと低ROEが攻撃軸。',
  },
  {
    ticker: '9749',
    nameJp: '富士ソフト',
    nameEn: 'Fuji Soft Incorporated',
    marketSegment: 'プライム',
    sector: 'IT・ソフトウェア',
    industryCode: '3700',
    marketCapOku: 5500,
    pbr: 1.2,
    roe: 6.5,
    netCashRatio: 0.15,
    crossShareRatio: 0.12,
    founderFamilyRatio: 0.22,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 3,
    vulnerabilityScore: calcScore(fujisoftFactors),
    vulnerabilityFactors: fujisoftFactors,
    pastActivists: ['3d'],
    currentActivists: [],
    defenseAdvisors: ['adv_mhm', 'adv_smbc_nikko'],
    agmDate: '2026-06-10',
    recentVotingResults: [
      {
        year: 2024,
        proposals: [
          { title: 'KKR TOB賛否（株主確認）', proposer: 'company', result: 'passed', forPercent: 83.1, issRecommendation: 'for', glRecommendation: 'for' },
        ],
      },
    ],
    description: '3D Investmentが主導した入札競争の結果、KKRがTOBを成立させ上場廃止。アクティビズム→PE入札設計の教科書的ケース。',
  },
  {
    ticker: '1890',
    nameJp: '東洋建設',
    nameEn: 'Toyo Construction Co., Ltd.',
    marketSegment: 'プライム',
    sector: '建設',
    industryCode: '2000',
    marketCapOku: 950,
    pbr: 0.6,
    roe: 5.1,
    netCashRatio: 0.42,
    crossShareRatio: 0.28,
    founderFamilyRatio: 0.0,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 2,
    vulnerabilityScore: calcScore(toyoConstrFactors),
    vulnerabilityFactors: toyoConstrFactors,
    pastActivists: ['yfo'],
    currentActivists: [],
    defenseAdvisors: ['adv_nagashima', 'adv_daiwa'],
    agmDate: '2026-06-15',
    recentVotingResults: [],
    description: 'YFO（ヤシマ財産管理）が3年かけたプロキシファイトの末、大成建設によるTOBが2025年に成立。長期戦アクティビズムの典型事例。',
  },
  {
    ticker: '2802',
    nameJp: '味の素',
    nameEn: 'Ajinomoto Co., Inc.',
    marketSegment: 'プライム',
    sector: '食品・飲料',
    industryCode: '3100',
    marketCapOku: 31000,
    pbr: 3.2,
    roe: 14.5,
    netCashRatio: 0.08,
    crossShareRatio: 0.15,
    founderFamilyRatio: 0.0,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 6,
    vulnerabilityScore: calcScore(ajinomotoFactors),
    vulnerabilityFactors: ajinomotoFactors,
    pastActivists: ['palliser'],
    currentActivists: ['palliser'],
    defenseAdvisors: ['adv_nishimura', 'adv_goldman'],
    agmDate: '2026-06-27',
    recentVotingResults: [],
    description: 'Palliser Capitalがコングロマリット・ディスカウント解消と事業ポートフォリオ最適化を要求。ROEは改善傾向にあるがPBRはまだ割安との主張。',
  },
  // Monitoring targets (not yet targeted)
  {
    ticker: '4911',
    nameJp: '資生堂',
    nameEn: 'Shiseido Company, Limited',
    marketSegment: 'プライム',
    sector: '化粧品',
    industryCode: '3300',
    marketCapOku: 12000,
    pbr: 2.1,
    roe: 3.5,
    netCashRatio: 0.08,
    crossShareRatio: 0.12,
    founderFamilyRatio: 0.0,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 5,
    vulnerabilityScore: calcScore(shiseidoFactors),
    vulnerabilityFactors: shiseidoFactors,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: ['adv_nishimura'],
    agmDate: '2026-03-27',
    recentVotingResults: [],
    description: '国内最大の化粧品メーカー。中国事業不振・ROE低下が続き、株主から経営刷新圧力。被アクティビズムの確率は中程度。',
  },
  {
    ticker: '4502',
    nameJp: '武田薬品工業',
    nameEn: 'Takeda Pharmaceutical Company Limited',
    marketSegment: 'プライム',
    sector: '医薬品',
    industryCode: '3500',
    marketCapOku: 60000,
    pbr: 0.9,
    roe: 4.2,
    netCashRatio: 0.05,
    crossShareRatio: 0.08,
    founderFamilyRatio: 0.0,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 4,
    vulnerabilityScore: calcScore(takeda),
    vulnerabilityFactors: takeda,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: [],
    agmDate: '2026-06-26',
    recentVotingResults: [],
    description: '日本最大の製薬会社。Shire買収後の高負債・PBR1倍割れが続き、海外機関投資家の注視下。アクティビズムより経営改善圧力が中心。',
  },
  {
    ticker: '6758',
    nameJp: 'ソニーグループ',
    nameEn: 'Sony Group Corporation',
    marketSegment: 'プライム',
    sector: 'エレクトロニクス・エンタメ',
    industryCode: '3600',
    marketCapOku: 160000,
    pbr: 2.3,
    roe: 15.2,
    netCashRatio: 0.05,
    crossShareRatio: 0.10,
    founderFamilyRatio: 0.0,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 8,
    vulnerabilityScore: calcScore(sonyFactors),
    vulnerabilityFactors: sonyFactors,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: [],
    agmDate: '2026-06-17',
    recentVotingResults: [],
    description: '世界的エレクトロニクス・エンタメ複合企業。コングロマリット・ディスカウントの指摘はあるが、業績好調につき脆弱性は低め。',
  },
  {
    ticker: '4755',
    nameJp: '楽天グループ',
    nameEn: 'Rakuten Group, Inc.',
    marketSegment: 'プライム',
    sector: 'テック・通信',
    industryCode: '3700',
    marketCapOku: 18000,
    pbr: 3.8,
    roe: -8.2,
    netCashRatio: 0.05,
    crossShareRatio: 0.15,
    founderFamilyRatio: 0.78,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 7,
    vulnerabilityScore: calcScore(rakutenFactors),
    vulnerabilityFactors: rakutenFactors,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: [],
    agmDate: '2026-03-28',
    recentVotingResults: [],
    description: 'モバイル事業の赤字が続く。三木谷氏の高い持株比率が防衛要因。コングロマリット複雑性と赤字が注視点。',
  },
  {
    ticker: '7267',
    nameJp: 'ホンダ',
    nameEn: 'Honda Motor Co., Ltd.',
    marketSegment: 'プライム',
    sector: '自動車',
    industryCode: '3200',
    marketCapOku: 88000,
    pbr: 0.7,
    roe: 8.5,
    netCashRatio: 0.18,
    crossShareRatio: 0.28,
    founderFamilyRatio: 0.0,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 3,
    vulnerabilityScore: calcScore(hondaFactors),
    vulnerabilityFactors: hondaFactors,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: [],
    agmDate: '2026-06-19',
    recentVotingResults: [],
    description: '日本2位の自動車メーカー。PBR0.7倍・政策保有株が攻撃ポイント。EV戦略の遅れも投資家懸念。',
  },
  {
    ticker: '9433',
    nameJp: 'KDDI',
    nameEn: 'KDDI Corporation',
    marketSegment: 'プライム',
    sector: '通信',
    industryCode: '4000',
    marketCapOku: 105000,
    pbr: 2.8,
    roe: 18.2,
    netCashRatio: 0.03,
    crossShareRatio: 0.22,
    founderFamilyRatio: 0.0,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 3,
    vulnerabilityScore: calcScore(kddiFac),
    vulnerabilityFactors: kddiFac,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: [],
    agmDate: '2026-06-19',
    recentVotingResults: [],
    description: '国内2位の通信キャリア。高ROE・高株主還元で機関投資家評価は良好。政策保有株の水準は低下傾向。',
  },
  {
    ticker: '9983',
    nameJp: 'ファーストリテイリング',
    nameEn: 'Fast Retailing Co., Ltd.',
    marketSegment: 'プライム',
    sector: '小売',
    industryCode: '3400',
    marketCapOku: 155000,
    pbr: 12.5,
    roe: 28.5,
    netCashRatio: 0.02,
    crossShareRatio: 0.02,
    founderFamilyRatio: 0.62,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 2,
    vulnerabilityScore: calcScore(fastRetFac),
    vulnerabilityFactors: fastRetFac,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: [],
    agmDate: '2025-11-27',
    recentVotingResults: [],
    description: 'ユニクロ運営会社。柳井正氏の高い持株比率がガバナンス懸念となるが、業績は好調。アクティビズムのターゲットになりにくい。',
  },
  {
    ticker: '4063',
    nameJp: '信越化学工業',
    nameEn: 'Shin-Etsu Chemical Co., Ltd.',
    marketSegment: 'プライム',
    sector: '化学',
    industryCode: '3200',
    marketCapOku: 125000,
    pbr: 3.5,
    roe: 22.8,
    netCashRatio: 0.25,
    crossShareRatio: 0.12,
    founderFamilyRatio: 0.38,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 3,
    vulnerabilityScore: calcScore(shinEtsuFac),
    vulnerabilityFactors: shinEtsuFac,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: [],
    agmDate: '2026-06-25',
    recentVotingResults: [],
    description: '世界最大の塩化ビニール・半導体シリコンメーカー。業績・ROEとも優秀で脆弱性は低い。過剰ネットキャッシュが唯一の弱点。',
  },
  {
    ticker: '6981',
    nameJp: '村田製作所',
    nameEn: 'Murata Manufacturing Co., Ltd.',
    marketSegment: 'プライム',
    sector: '電子部品',
    industryCode: '3600',
    marketCapOku: 82000,
    pbr: 3.2,
    roe: 14.5,
    netCashRatio: 0.22,
    crossShareRatio: 0.18,
    founderFamilyRatio: 0.32,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 2,
    vulnerabilityScore: calcScore(murataMfgFac),
    vulnerabilityFactors: murataMfgFac,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: [],
    agmDate: '2026-06-18',
    recentVotingResults: [],
    description: '積層セラミックコンデンサーで世界首位。村田家の持株比率が高く創業者ガバナンスが継続。業績は安定的。',
  },
  {
    ticker: '6861',
    nameJp: 'キーエンス',
    nameEn: 'Keyence Corporation',
    marketSegment: 'プライム',
    sector: 'FA・センサー',
    industryCode: '3600',
    marketCapOku: 185000,
    pbr: 7.8,
    roe: 25.5,
    netCashRatio: 0.38,
    crossShareRatio: 0.03,
    founderFamilyRatio: 0.52,
    isParentSub: false,
    parentCompany: null,
    segmentCount: 1,
    vulnerabilityScore: calcScore(keyenceFac),
    vulnerabilityFactors: keyenceFac,
    pastActivists: [],
    currentActivists: [],
    defenseAdvisors: [],
    agmDate: '2026-06-10',
    recentVotingResults: [],
    description: '日本最高水準の営業利益率を誇るFA機器メーカー。創業者家族の持株比率が高いが業績・株主還元とも優秀で脆弱性は最低水準。',
  },
];

export function getCompanyByTicker(ticker: string): Company | undefined {
  return companies.find((c) => c.ticker === ticker);
}

export function getCompaniesByActivist(activistId: string): Company[] {
  return companies.filter(
    (c) => c.pastActivists.includes(activistId) || c.currentActivists.includes(activistId)
  );
}
