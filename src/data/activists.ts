export type ConfidenceLevel = 'A' | 'B' | 'C';
export type StrategyType = 'Pure Activist' | 'Engagement' | 'Event-Driven' | 'Activist Short' | 'PE-adjacent';
export type HostilityLevel = 'Very High' | 'High' | 'Medium' | 'Low';

export interface Activist {
  id: string;
  nameEn: string;
  nameJp: string;
  hq: string;
  founded: number;
  founder: string;
  aumJpyOku: number;
  strategy: StrategyType;
  hostility: HostilityLevel;
  specialty: string;
  edinetCode: string;
  confidence: ConfidenceLevel;
  notableTargets: string[];
  campaignCount: number;
  deckCount: number;
  description: string;
  vehicles?: { name: string; type: string; code: string; location: string }[];
  signaturePlays?: string[];
  colorAccent?: string;
}

export const activists: Activist[] = [
  {
    id: 'oasis',
    nameEn: 'Oasis Management',
    nameJp: 'オアシス・マネジメント',
    hq: 'Hong Kong',
    founded: 2002,
    founder: 'Seth Fischer',
    aumJpyOku: 4149,
    strategy: 'Pure Activist',
    hostility: 'High',
    specialty: 'メディアキャンペーン併用、訴訟も辞さず',
    edinetCode: 'E31883',
    confidence: 'A',
    notableTargets: ['花王', '京セラ', 'DIC', 'フジテック', '東京ドーム'],
    campaignCount: 22,
    deckCount: 25,
    description:
      '日本市場で「A Better X」「Corp Gov」シリーズの専用キャンペーンサイトを多数展開する純アクティビスト。フィッシャーのCIO主導で、メディア圧力と訴訟を組み合わせた高攻撃性の戦術が特徴。',
    vehicles: [
      { name: 'Oasis Management Company Ltd.', type: 'Manager', code: 'E31883', location: 'Hong Kong' },
      { name: 'Oasis Investments II Master Fund Ltd.', type: 'Fund', code: '—', location: 'Cayman Islands' },
    ],
    signaturePlays: [
      '「A Better X」専用ドメイン・プレゼン展開',
      'ESG軸での社会的圧力をメディアと並行展開',
      '訴訟・法的手段を交渉ツールとして明示',
      '個人宛の公開書簡による取締役への圧力',
    ],
    colorAccent: '#C8242C',
  },
  {
    id: 'elliott',
    nameEn: 'Elliott Investment Management',
    nameJp: 'エリオット・インベストメント・マネジメント',
    hq: 'United States',
    founded: 1977,
    founder: 'Paul Singer',
    aumJpyOku: 3000,
    strategy: 'Pure Activist',
    hostility: 'High',
    specialty: 'グローバル巨大ファンド、価格交渉力',
    edinetCode: '—',
    confidence: 'A',
    notableTargets: ['豊田自動織機', 'ダイキン', '東京ガス', '大日本印刷', 'ソフトバンクG', '三井不動産'],
    campaignCount: 7,
    deckCount: 5,
    description:
      '世界最大級のアクティビスト・ヘッジファンド。日本では、トヨタ・ファミリーの豊田自動織機MBOで価格を1,800円引き上げ成功させるなど、価格交渉に強み。',
    vehicles: [
      { name: 'Elliott Investment Management L.P.', type: 'Manager', code: '—', location: 'USA' },
      { name: 'Paul E. Singer', type: 'Individual', code: '—', location: 'USA' },
    ],
    signaturePlays: [
      'グローバルM&A価格交渉プレイブックの適用',
      '大量持分取得で交渉テーブルを強制的に設定',
      '日本語での公開提言書発表（現地化戦略）',
      'TOB価格に対する公正性意見への異議申し立て',
    ],
    colorAccent: '#1F4E78',
  },
  {
    id: 'murakami',
    nameEn: 'Murakami Group (Former Murakami Fund)',
    nameJp: '旧村上ファンド系',
    hq: 'Japan / Singapore',
    founded: 2006,
    founder: '村上世彰（再起）',
    aumJpyOku: 2261,
    strategy: 'Pure Activist',
    hostility: 'Very High',
    specialty: 'イベントドリブン、TOB誘発、家族ネットワーク',
    edinetCode: 'E35393 ほか多数',
    confidence: 'A',
    notableTargets: ['フジ・メディアHD', 'コスモエネルギーHD', '養命酒製造', '三井松島HD', 'JSR', '新生銀行'],
    campaignCount: 28,
    deckCount: 12,
    description:
      '村上世彰の家族ネットワーク（野村絢、野村幸弘、村上貴輝）と50超のSPC（レノ、シティインデックスイレブンス等）で構成される、日本最大級のイベントドリブン・アクティビスト集団。',
    vehicles: [
      { name: 'レノ（合同会社）', type: 'SPC', code: 'E37281', location: 'Japan' },
      { name: 'シティインデックスイレブンス（株式会社）', type: 'SPC', code: 'E35393', location: 'Japan' },
      { name: '湯沢（旧シティインデックスキャピタル）', type: 'SPC', code: '—', location: 'Japan' },
      { name: 'M&A Research Institute Holdings', type: 'Fund', code: '—', location: 'Singapore' },
    ],
    signaturePlays: [
      '50超のSPC・ファンド経由での匿名的持株積み上げ',
      'TOB誘発を目的とした大量取得後の経営改善要求',
      '家族間での役割分担（世彰・絢・幸弘・貴輝）',
      '親子上場解消・MBO誘発の設計',
    ],
    colorAccent: '#4A7A5C',
  },
];

export const getActivistById = (id: string) => activists.find((a) => a.id === id);
