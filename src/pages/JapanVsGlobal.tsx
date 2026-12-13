import { PageHeader, SectionTitle, DataNote, ActorLink } from '../components/px/ui';
import { lookup } from '../api';

const comparisons = [
  {
    japanese: '花王 × Oasis',
    activistId: 'oasis',
    global: 'P&G × Trian (2017, 米)',
    similarity: '消費財巨人への変革型アクティビズム。ROE・資本効率改善要求と取締役会へのアクセス要求が共通。',
    difference: 'P&G案件ではNelson Peltzが取締役に就任、花王案件はまだ交渉継続中。日本は取締役選任に至るまでのハードルが高い。',
    outcome: 'P&G: Peltz就任後に変革加速→株価回復。花王: 未決。',
  },
  {
    japanese: '豊田自動織機 × Elliott',
    activistId: 'elliott',
    global: 'Dell Technologies MBO × Carl Icahn (2013, 米)',
    similarity: 'MBO価格への公正性異議申し立て。グローバル大型ファンドが価格を引き上げた点が共通。',
    difference: 'Dell案件は最終的にDellが勝利しIcahn撤退。豊田案件は価格引き上げに成功した点でより実質的な成果。',
    outcome: 'Dell: Icahn撤退。豊田: Elliott 1,800円引き上げ成功。',
  },
  {
    japanese: '富士ソフト × 3D Investment',
    activistId: '3d',
    global: 'Darden Restaurants × Starboard Value (2014, 米)',
    similarity: '株主提案→取締役会全員交代→M&Aプロセス設計という長期的な「設計者型」アクティビズム。',
    difference: 'Darden案件は全11名取締役交代という過激さ。富士ソフト案件は入札競争設計という方法論の差。',
    outcome: 'Darden: 取締役全員交代→経営刷新→株価回復。富士ソフト: KKR TOB成立。',
  },
  {
    japanese: '東洋建設 × YFO',
    activistId: 'yfo',
    global: 'Air Products × Bill Ackman (2013, 米)',
    similarity: 'ファミリーオフィス的な長期エンゲージメントとプロキシファイト。',
    difference: 'AirProducts案件はAckmanが敗北。YFO案件は3年かけて完全勝利という希有なケース。',
    outcome: 'Air Products: Ackman敗北撤退。東洋建設: 3年で大成建設TOB成立。',
  },
];

const peculiarities = [
  { head: '交渉の遅さ', body: '日本の経営者文化は公開批判への抵抗が強く、同じ成果を得るのに米国案件の2-3倍の時間を要する傾向がある。' },
  { head: 'ISSの影響力', body: '外国人持株が高い企業では、ISSの推奨が決定的な影響を持つ。日本特有の「おもんぱかり」文化もある。' },
  { head: '政策保有株の解体', body: '日本特有の「持合い構造」解体は、欧米にない固有の攻撃軸として機能する。' },
  { head: '東証改革の追い風', body: '2023年以降の東証PBR改革方針は、欧米にない外部からの規制圧力として機能している。' },
];

export default function JapanVsGlobal() {
  return (
    <div>
      <PageHeader
        title="日本 vs グローバル対応マップ"
        lede="日本の案件を海外の代表的プレイブックに対応させる。「この案件は海外で言うと何系統か」を理解することで、次のイベントシーケンスが予測できる。"
        crumbs={[
          { label: 'ホーム', to: '/' },
          { label: 'Decode' },
          { label: '日本と海外' },
        ]}
      />

      <div className="px-shell py-8">
        <SectionTitle title="対応マップ" />
        <div className="space-y-5">
          {comparisons.map((c, i) => {
            const resolvedId = c.activistId ? lookup.resolveActivistId(c.activistId) : undefined;
            return (
              <div key={i} className="overflow-hidden rounded-lg bg-px-fill">
                <div className="flex flex-wrap items-center gap-3 border-b border-px-line bg-px-ground px-5 py-3">
                  <span className="inline-flex items-center rounded-full bg-px-warn-wash px-2.5 py-0.5 text-xs font-medium text-px-warn">日本</span>
                  <span className="text-sm font-bold text-px-ink">{c.japanese}</span>
                  <span className="text-px-ink3">→</span>
                  <span className="inline-flex items-center rounded-full bg-px-hold-wash px-2.5 py-0.5 text-xs font-medium text-px-hold">海外</span>
                  <span className="text-sm text-px-ink2">{c.global}</span>
                </div>
                <div className="grid gap-5 p-5 lg:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-px-ink3">共通点</p>
                      <p className="text-sm leading-relaxed text-px-ink">{c.similarity}</p>
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-px-ink3">差異</p>
                      <p className="text-sm leading-relaxed text-px-ink2">{c.difference}</p>
                    </div>
                  </div>
                  <div className="rounded-md bg-px-ground p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-px-ink3">結末の比較</p>
                    <p className="text-sm leading-relaxed text-px-ink">{c.outcome}</p>
                    {resolvedId && (
                      <p className="mt-3 text-xs text-px-ink3">
                        アクティビスト詳細: <ActorLink id={resolvedId} />
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-lg bg-px-fill p-6">
          <SectionTitle title="日本案件の特有性" />
          <div className="grid gap-4 text-sm text-px-ink2 sm:grid-cols-2">
            {peculiarities.map((p) => (
              <p key={p.head} className="leading-relaxed">
                <span className="font-semibold text-px-ink">{p.head}:</span> {p.body}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <DataNote>対応関係は編集部の解釈であり、事実の記録ではありません。投資助言ではありません。</DataNote>
        </div>
      </div>
    </div>
  );
}
