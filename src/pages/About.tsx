import { PageHeader, SectionTitle, DataNote } from '../components/px/ui';
import { lookup } from '../api';

/* About page — visual upgrade to v2 tokens only. The #data section is kept
 * intact (content unchanged) per the redesign rules. */

const principles = [
  { do: '冷静、深い、知的、中立的でも臆さない', dont: '煽り、断定的批判、「ハゲタカ」型レトリック', label: 'トーン' },
  { do: '「構造」「論点」「次の一手」「波及」「前例」', dont: '「物言う株主」「短期志向」「正義」「悪」', label: '語彙' },
  { do: '1次資料の引用・出典を必ず明示', dont: '出典なしの推測、印象論', label: 'データ' },
  { do: '仮説と確度を分ける。「○○の可能性が高い」を明示', dont: '確度を曖昧にする、断定', label: '解釈' },
];

const readers = [
  { persona: '機関投資家・アナリスト', use: '個別案件の構造分析、次の一手予測、議決権助言会社の論点' },
  { persona: '企業経営者・IR担当', use: '自社業界の被アクティビズム事例、防衛策の前例、IRの改善ポイント' },
  { persona: '法律事務所・FA', use: '過去案件の経緯と結末、提案類型ごとのリーガル論点' },
  { persona: '記者・編集者', use: '引用ソース、デック直リンク、アクティビストの歴史' },
  { persona: '個人投資家', use: '「この企業狙われる？」「このファンドって何者？」' },
];

export default function About() {
  const meta = lookup.meta();
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: 'Proxiaについて' }]}
        title="速報の先、解釈の深さで戦う"
        lede={<span className="font-mono">"Activism, structurally read."</span>}
      />

      <div className="px-shell space-y-10 py-8">
        {/* Manifesto */}
        <section className="rounded-md bg-px-fill p-6">
          <SectionTitle title="マニフェスト" />
          <div className="space-y-4">
            <p className="px-lede">
              Bloomberg的な「事実速報」でもなく、X的な「煽り」でもない。その中間にある「なぜ今／なぜこの企業／なぜこの要求／本当の狙い／次の一手」を読むことに特化した編集系サイト——それがProxiaです。
            </p>
            <p className="px-lede">
              事実を流すメディアは既に存在します。私たちの差別化は、「速さ」でも「量」でもなく、「構造理解の深さ」にあります。あらゆるアクティビスト案件には、その背後に市場構造の変化、規制環境の変化、ファンドの戦略的思惑が交差しています。Proxiaはその交差点を読み、次の一手を視野に入れた解釈をお届けします。
            </p>
            <p className="px-lede">
              「中立」は私たちのゴールではありません。「構造理解の深さ」で信頼を取りに行くメディアです。
            </p>
          </div>
        </section>

        {/* Editorial principles */}
        <section id="editorial">
          <SectionTitle title="編集方針" />
          <div className="grid gap-4 sm:grid-cols-2">
            {principles.map((p) => (
              <div key={p.label} className="rounded-md bg-px-fill p-5">
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-px-ink3">{p.label}</h3>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 text-xs font-bold text-px-resp">DO</span>
                    <p className="text-sm text-px-ink">{p.do}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 text-xs font-bold text-px-warn">NOT</span>
                    <p className="text-sm text-px-ink3">{p.dont}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Target users */}
        <section>
          <SectionTitle title="読者" />
          <div className="grid gap-3 sm:grid-cols-2">
            {readers.map((u) => (
              <div key={u.persona} className="flex items-start gap-3 rounded-md bg-px-fill p-4">
                <div className="w-1 shrink-0 self-stretch rounded-full bg-px-brand" />
                <div>
                  <p className="text-sm font-medium text-px-ink">{u.persona}</p>
                  <p className="mt-1 text-xs leading-relaxed text-px-ink3">{u.use}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="rounded-md bg-px-fill p-6">
          <SectionTitle title="コンタクト・寄稿" />
          <p className="px-lede mb-3">
            情報提供・寄稿のご提案は <span className="font-medium text-px-brand">editorial@decode.market</span> まで。一次資料の共有・訂正のご依頼も歓迎します。
          </p>
          <p className="px-lede">取材・メディアのお問い合わせも同アドレスにてお受けします。</p>
        </section>

        {/* Disclaimer */}
        <section id="terms" className="rounded-md bg-px-fill p-6">
          <h2 className="px-h2 mb-4" id="privacy">
            免責・利用規約・プライバシー
          </h2>
          <div className="space-y-3 text-xs leading-relaxed text-px-ink3">
            <p>本サイトに掲載される情報は、編集部の独自調査・解釈に基づくものであり、投資助言・法的助言を目的とするものではありません。</p>
            <p>確度バッジ（A/B/C）は編集部の主観的評価であり、情報の正確性・完全性を保証するものではありません。投資判断は読者自身の責任において行ってください。</p>
            <p>本サイトに記載された情報の利用により生じた損害について、当編集部は一切の責任を負いません。</p>
            <p>プライバシーポリシー: 本サイトではニュースレター登録のためのメールアドレスを収集します。収集した情報は第三者に提供しません。</p>
          </div>
        </section>

        {/* #data section — kept intact (content unchanged) */}
        <section id="data" className="scroll-mt-24">
          <h2 className="px-h2 mb-4">データの作り方と既知の制約</h2>
          <div className="space-y-3 px-lede">
            <p>Proxiaは公開資料（大量保有報告書、適時開示、アクティビストの公開書簡・資料、報道）を、アクティビスト・法的主体・案件・ニュース・資料に構造化して記録しています。画面上のアクティビストは一般に呼ばれるグループ単位で、提出者・ファンド等の法的主体は詳細ページで確認できます。</p>
            <p>ニュースは「売買」「要求・働きかけ」「対応」「結果」の4区分に分類しています。保有比率はニュース要約からの抽出値で、原本との照合はEDINETとの照合を順次行います。推計値・編集部の解釈・未照合のデータには、その旨を表示しています。</p>
            <p>
              <a href="/analytics#quality" className="text-px-brand hover:underline">
                現在のデータ品質と既知の制約を見る
              </a>
            </p>
          </div>

          <div id="quality" className="mt-6">
            <SectionTitle title="データの品質と既知の制約" aside={<span className="text-px-ink3">データ {meta.version}／{meta.asOf}</span>} />
            <div className="overflow-x-auto">
              <table className="w-full">
                <tbody>
                  {meta.issues.map((i) => (
                    <tr key={i.id}>
                      <td className="px-td w-1/3 font-medium">{i.label}</td>
                      <td className="px-td w-20 text-right px-num">{i.count}件</td>
                      <td className="px-td text-px-ink2">{i.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <div>
          <DataNote>本サイトは編集部の独自調査に基づく情報プラットフォームです。掲載情報は投資助言ではありません。</DataNote>
        </div>
      </div>
    </div>
  );
}
