import { tenQuestions } from '../data/frameworks';
import { PageHeader, SectionTitle, Prov } from '../components/px/ui';

export default function TenQuestions() {
  return (
    <div>
      <PageHeader
        title="すべての案件を読むための10の問い"
        lede="どのアクティビスト案件にも、同じ問いが通底している。この10問を順番に問うことで、「なぜ今、なぜこの企業、次に何が起こるか」が構造的に見えてくる。"
        crumbs={[
          { label: 'ホーム', to: '/' },
          { label: 'Decode' },
          { label: '10の問い' },
        ]}
      />

      <div className="px-shell py-8">
        <SectionTitle title="10の問い" aside={<Prov kind="editorial" />} />
        <div className="space-y-4">
          {tenQuestions.map((q) => (
            <div key={q.id} className="overflow-hidden rounded-lg bg-px-fill">
              <div className="flex items-center gap-3 border-b border-px-line bg-px-ground px-5 py-3">
                <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded bg-px-brand text-sm font-bold text-white">
                  {String(q.id).padStart(2, '0')}
                </span>
                <h2 className="text-sm font-bold text-px-ink">{q.q}</h2>
              </div>
              <div className="p-5">
                <p className="mb-4 text-sm leading-relaxed text-px-ink2">
                  {q.body}
                </p>
                {q.exampleCase && (
                  <div className="rounded-md bg-px-brand-wash px-4 py-3">
                    <p className="text-xs leading-relaxed text-px-brand-ink">
                      <span className="font-semibold">代表事例:</span> {q.exampleCase}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
