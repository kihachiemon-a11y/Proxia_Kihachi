export interface StandstillAgreement {
  id: string;
  activistId: string;
  activistName: string;
  companyTicker: string;
  companyName: string;
  caseSlug: string;
  signedDate: string;
  duration: string;

  terms: {
    boardSeats: { granted: number; names: string[] };
    proposalsWithdrawn: number;
    buybackCommitmentOku: number | null;
    dividendCommitment: string | null;
    confidentialityScope: string;
    nonDisparagement: boolean;
    whiteKnightInvolved: boolean;
  };

  outcomeTracking: {
    boardSeatsActuallyTaken: number;
    buybackExecutedOku: number | null;
    standstillBreached: boolean;
    notes: string;
  };

  sources: string[];
  tags: string[];
}

export const standstillAgreements: StandstillAgreement[] = [
  {
    id: 'ss_oasis_fujitec_2023',
    activistId: 'oasis',
    activistName: 'Oasis Management',
    companyTicker: '6406',
    companyName: 'フジテック',
    caseSlug: 'oasis-fujitec',
    signedDate: '2023-03-28',
    duration: '合意なし（EGM強行）',
    terms: {
      boardSeats: { granted: 5, names: ['Oasis候補取締役5名'] },
      proposalsWithdrawn: 0,
      buybackCommitmentOku: null,
      dividendCommitment: null,
      confidentialityScope: 'なし（公開対立）',
      nonDisparagement: false,
      whiteKnightInvolved: false,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 5,
      buybackExecutedOku: null,
      standstillBreached: false,
      notes: 'EGMで取締役会全員を交代。山田会長を罷免しOasis候補5名が選任。ガバナンス改革の典型事例。',
    },
    sources: ['フジテック臨時株主総会議事録（2023-03-28）', 'Oasis公開書簡（2022-11）'],
    tags: ['取締役会交代', 'EGM', 'プロキシファイト'],
  },
  {
    id: 'ss_yfo_toyo_construction_2025',
    activistId: 'yfo',
    activistName: 'YFO（ヤシマ財産管理）',
    companyTicker: '1890',
    companyName: '東洋建設',
    caseSlug: 'toyo-construction-yfo',
    signedDate: '2025-04-15',
    duration: 'TOB成立につき自動終了',
    terms: {
      boardSeats: { granted: 2, names: ['YFO指名取締役2名'] },
      proposalsWithdrawn: 3,
      buybackCommitmentOku: null,
      dividendCommitment: null,
      confidentialityScope: '取締役会審議内容',
      nonDisparagement: true,
      whiteKnightInvolved: true,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 2,
      buybackExecutedOku: null,
      standstillBreached: false,
      notes: '大成建設によるTOBが2025年4月に成立。3年間のキャンペーンがTOBで終結。YFOの平均取得単価比で80%超のリターン。',
    },
    sources: ['東洋建設適時開示（2025-04-15）', '大成建設TOB公告'],
    tags: ['TOB成立', '長期戦', 'ホワイトナイト'],
  },
  {
    id: 'ss_3d_fujisoft_2024',
    activistId: '3d',
    activistName: '3D Investment Partners',
    companyTicker: '9749',
    companyName: '富士ソフト',
    caseSlug: 'fujisoft-3d',
    signedDate: '2024-09-05',
    duration: 'KKR TOB成立につき終了',
    terms: {
      boardSeats: { granted: 3, names: ['3D候補取締役3名'] },
      proposalsWithdrawn: 2,
      buybackCommitmentOku: null,
      dividendCommitment: null,
      confidentialityScope: 'M&Aプロセス詳細',
      nonDisparagement: true,
      whiteKnightInvolved: false,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 3,
      buybackExecutedOku: null,
      standstillBreached: false,
      notes: 'KKRとBain Capitalの競合入札を3D Investmentが主導。KKR TOBが最終勝者。上場廃止完了。',
    },
    sources: ['富士ソフト公告（2024-09-05）', 'KKR TOB届出書'],
    tags: ['TOB成立', 'PE入札', '入札競争'],
  },
  {
    id: 'ss_jic_toshiba_2023',
    activistId: 'effissimo',
    activistName: 'Effissimo Capital Management',
    companyTicker: '6502',
    companyName: '東芝',
    caseSlug: 'effissimo-toshiba',
    signedDate: '2023-09-01',
    duration: 'JIP TOB成立につき終了',
    terms: {
      boardSeats: { granted: 0, names: [] },
      proposalsWithdrawn: 1,
      buybackCommitmentOku: null,
      dividendCommitment: null,
      confidentialityScope: '全交渉内容',
      nonDisparagement: true,
      whiteKnightInvolved: false,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 0,
      buybackExecutedOku: null,
      standstillBreached: false,
      notes: 'JIP（日本産業パートナーズ）コンソーシアムによるTOBが成立。非公開化完了。Effissimo・3D・Farallon各ファンドが株主提案を展開した後、JIP買収で収束。',
    },
    sources: ['東芝臨時報告書（2023-09-01）', 'JIP TOB届出'],
    tags: ['TOB成立', '非公開化', '複数活動家'],
  },
  {
    id: 'ss_murakami_jafco_2022',
    activistId: 'murakami',
    activistName: '村上系ファンド（シティインデックスキャピタル）',
    companyTicker: '8595',
    companyName: 'ジャフコグループ',
    caseSlug: 'murakami-jafco',
    signedDate: '2022-06-23',
    duration: '3年スタンドスティル',
    terms: {
      boardSeats: { granted: 1, names: ['村上系候補1名'] },
      proposalsWithdrawn: 2,
      buybackCommitmentOku: 250,
      dividendCommitment: '年間配当150円以上',
      confidentialityScope: '経営計画内容',
      nonDisparagement: true,
      whiteKnightInvolved: false,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 1,
      buybackExecutedOku: 200,
      standstillBreached: false,
      notes: '自社株買い250億円の約束のうち200億円を実行。配当は150円を維持。村上系はスタンドスティル期間中に漸次売却。',
    },
    sources: ['ジャフコ適時開示（2022-06-23）', '定時株主総会議事録2022'],
    tags: ['スタンドスティル', '自社株買い', '配当コミット'],
  },
  {
    id: 'ss_murakami_cosmo_2023',
    activistId: 'murakami',
    activistName: '旧村上系（丸木ファンド関連）',
    companyTicker: '5021',
    companyName: 'コスモエネルギーホールディングス',
    caseSlug: 'murakami-cosmo',
    signedDate: '2023-05-19',
    duration: '岩谷産業による株式取得に伴い終了',
    terms: {
      boardSeats: { granted: 0, names: [] },
      proposalsWithdrawn: 0,
      buybackCommitmentOku: null,
      dividendCommitment: null,
      confidentialityScope: 'なし',
      nonDisparagement: false,
      whiteKnightInvolved: true,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 0,
      buybackExecutedOku: null,
      standstillBreached: false,
      notes: '岩谷産業がコスモ株を20%取得し大株主となることで、村上系の動きが実質牽制された。典型的なホワイトナイト戦術。',
    },
    sources: ['コスモエネルギー適時開示（2023-05-19）', '岩谷産業プレスリリース'],
    tags: ['ホワイトナイト', '株主構成変化'],
  },
  {
    id: 'ss_couche_tard_ssi_2024',
    activistId: 'external',
    activistName: 'Alimentation Couche-Tard（買収側）',
    companyTicker: '3382',
    companyName: 'セブン&アイ・ホールディングス',
    caseSlug: 'couche-tard-seven',
    signedDate: '2024-11-15',
    duration: '撤退につき終了',
    terms: {
      boardSeats: { granted: 0, names: [] },
      proposalsWithdrawn: 0,
      buybackCommitmentOku: null,
      dividendCommitment: null,
      confidentialityScope: '買収価格・条件詳細',
      nonDisparagement: true,
      whiteKnightInvolved: false,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 0,
      buybackExecutedOku: null,
      standstillBreached: false,
      notes: 'Couche-Tardによる友好的TOB提案（約6兆円）をセブン&アイが拒否。最終的にCouche-Tardが撤退を表明。MBOへの転換が焦点に。',
    },
    sources: ['セブン&アイ適時開示（2024-11）', 'Couche-Tard撤退プレスリリース'],
    tags: ['撤退', '大型案件', 'MBO転換'],
  },
  {
    id: 'ss_murakami_yomeishu_2026',
    activistId: 'murakami',
    activistName: '村上系（湯沢・レノ）',
    companyTicker: '2540',
    companyName: '養命酒製造',
    caseSlug: 'yomeishu-murakami',
    signedDate: '2026-02-20',
    duration: 'ツムラ取得契約条件付き',
    terms: {
      boardSeats: { granted: 1, names: ['湯沢指名取締役'] },
      proposalsWithdrawn: 0,
      buybackCommitmentOku: 50,
      dividendCommitment: null,
      confidentialityScope: 'ツムラ交渉内容',
      nonDisparagement: false,
      whiteKnightInvolved: true,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 1,
      buybackExecutedOku: null,
      standstillBreached: false,
      notes: 'ツムラが養命酒製造の株式を段階的に取得する契約を締結。ホワイトナイト的立場でツムラが介入しており、最終的な帰結は未確定。',
    },
    sources: ['養命酒製造適時開示（2026-02-20）', 'ツムラプレスリリース'],
    tags: ['継続中', 'ホワイトナイト', '薬品会社'],
  },
  {
    id: 'ss_effissimo_nissan_2023',
    activistId: 'effissimo',
    activistName: 'Effissimo + Strategic Capital',
    companyTicker: '7222',
    companyName: '日産車体',
    caseSlug: 'effissimo-nissan-shatai',
    signedDate: '2023-06-22',
    duration: '2年',
    terms: {
      boardSeats: { granted: 3, names: ['独立社外取締役3名'] },
      proposalsWithdrawn: 1,
      buybackCommitmentOku: 100,
      dividendCommitment: '年間配当40円維持',
      confidentialityScope: '経営計画詳細',
      nonDisparagement: true,
      whiteKnightInvolved: false,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 3,
      buybackExecutedOku: 80,
      standstillBreached: false,
      notes: '独立取締役3名を選任。自社株買い100億円のうち80億円を実行。ROE改善計画の開示が進んでいる。',
    },
    sources: ['日産車体定時株主総会議事録（2023-06-22）'],
    tags: ['スタンドスティル', '取締役選任', '自社株買い'],
  },
  {
    id: 'ss_strategic_daidoh_2022',
    activistId: 'strategic',
    activistName: 'Strategic Capital',
    companyTicker: '3205',
    companyName: 'ダイドーリミテッド',
    caseSlug: 'strategic-daidoh',
    signedDate: '2022-09-01',
    duration: '全株式売却につき終了',
    terms: {
      boardSeats: { granted: 2, names: ['Strategic候補2名'] },
      proposalsWithdrawn: 2,
      buybackCommitmentOku: 30,
      dividendCommitment: null,
      confidentialityScope: '株式売却プロセス',
      nonDisparagement: true,
      whiteKnightInvolved: false,
    },
    outcomeTracking: {
      boardSeatsActuallyTaken: 2,
      buybackExecutedOku: 30,
      standstillBreached: false,
      notes: '取締役2名選任後、経営改革が進展。Strategic Capitalが保有全株を売却して撤退。自社株買い30億円は全額実行。',
    },
    sources: ['ダイドーリミテッド適時開示（2022-09）'],
    tags: ['合意', '取締役選任', '自社株買い完全実行'],
  },
];

export function getStandstillById(id: string): StandstillAgreement | undefined {
  return standstillAgreements.find((s) => s.id === id);
}
