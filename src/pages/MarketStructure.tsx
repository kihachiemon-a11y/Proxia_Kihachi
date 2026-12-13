import { PageHeader, SectionTitle, DataNote } from '../components/px/ui';

const layers = [
  {
    num: 1,
    label: '投資家層',
    en: 'Investor Layer',
    desc: '純アクティビスト・エンゲージメント型・ファミリーオフィス・PEが競合・協調する層。資金力と意思決定構造が案件の「強度」を決める。',
    entities: ['純アクティビスト（Oasis, Elliott, 旧村上）', 'エンゲージメント型（Misaki, Asuka）', 'ファミリーオフィス（YFO等）', 'PE（KKR, Bain）'],
  },
  {
    num: 2,
    label: '企業層',
    en: 'Corporate Layer',
    desc: 'アクティビストの「勝てる構造」を分析するための層。PBR・ROE・創業家比率・外国人比率・政策保有株比率が攻撃されやすさを決める。',
    entities: ['対象企業（取締役会・経営陣）', '関連子会社（親子上場）', '主要取引先・仕入先', 'ホワイトナイト候補'],
  },
  {
    num: 3,
    label: 'メディア・助言層',
    en: 'Media & Advisory Layer',
    desc: 'ISSとグラスルイスの議決権助言が機関投資家の議決権行使を左右する。メディア報道が経営側への圧力・世論形成に影響する。',
    entities: ['ISS（議決権助言）', 'Glass Lewis（議決権助言）', '金融メディア（日経・Bloomberg・Reuters）', '法律事務所・投資銀行（FA）'],
  },
  {
    num: 4,
    label: '市場構造・規制層',
    en: 'Market & Regulatory Layer',
    desc: '東証のPBR改革方針・コーポレートガバナンスコード・金融庁のスチュワードシップコードが「游びのルール」を定める背景層。',
    entities: ['東京証券取引所（JPX）', '金融庁', 'コーポレートガバナンスコード', '経産省（産業政策）'],
  },
];

export default function MarketStructure() {
  return (
    <div>
      <PageHeader
        title="4層市場モデル"
        lede="日本のアクティビズムを4つの層の相互作用として読む。個別案件を単独で見るのではなく、4層の構造の中に位置づけることで、「なぜ今動くのか」が理解できる。"
        crumbs={[
          { label: 'ホーム', to: '/' },
          { label: 'Decode' },
          { label: '市場構造' },
        ]}
      />

      <div className="px-shell py-8">
        <div className="space-y-4">
          {layers.map((layer) => (
            <div key={layer.num} className="rounded-lg bg-px-fill p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded bg-px-brand text-sm font-bold text-white">
                  {layer.num}
                </div>
                <div className="flex-1">
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <h2 className="text-base font-bold text-px-ink">{layer.label}</h2>
                    <span className="text-xs text-px-ink3">{layer.en}</span>
                  </div>
                  <p className="mb-4 text-sm leading-relaxed text-px-ink2">{layer.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {layer.entities.map((e) => (
                      <span key={e} className="rounded-full bg-px-fill px-2.5 py-0.5 text-xs text-px-ink2">
                        {e}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-lg bg-px-brand-wash p-5">
          <SectionTitle title="4層の相互作用を読む" />
          <p className="text-sm leading-relaxed text-px-brand-ink">
            アクティビスト案件が「なぜ今動いているか」は、4層の動きを重ねて読むことで見えてくる。例: 東証のPBR改革（第4層）→ ISS のガバナンス推奨強化（第3層）→ 外国人機関投資家の支持率上昇（第1層）→ 対象企業のROE構造（第2層）という連鎖が、2024-2026年のアクティビズム増加を説明する。
          </p>
        </div>

        <div className="mt-6">
          <DataNote>モデルは編集部の分析枠組みであり、個別企業の投資助言ではありません。</DataNote>
        </div>
      </div>
    </div>
  );
}
