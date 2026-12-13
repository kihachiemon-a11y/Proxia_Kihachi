import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { caseTypologies } from '../data/frameworks';
import { PageHeader, SectionTitle } from '../components/px/ui';

const frameworks = [
  {
    to: '/frameworks/10-questions',
    label: '10の問い',
    en: 'The 10 Questions',
    desc: 'すべての案件を読むときに使う編集部のフレームワーク。なぜ今？なぜこの企業？次に何が起こる？',
    tag: '必読',
  },
  {
    to: '/frameworks/case-typology',
    label: '案件類型マトリクス',
    en: 'Case Typology Matrix',
    desc: '変革型・金融工学型・象徴型・イベントドリブン型など7類型の解説と代表事例。',
    tag: '構造',
  },
  {
    to: '/frameworks/market-structure',
    label: '4層市場モデル',
    en: 'Market Structure Model',
    desc: '投資家層・企業層・メディア層・市場構造層の4層で日本のアクティビズムの全体像を俯瞰する。',
    tag: 'モデル',
  },
  {
    to: '/frameworks/japan-vs-global',
    label: '日本 vs グローバル対応マップ',
    en: 'Japan vs. Global Playbooks',
    desc: '日本の案件を海外の代表的プレイブックに対応させる。Trian×P&G、Elliott×AT&Tとの比較。',
    tag: '比較',
  },
];

export default function Frameworks() {
  return (
    <div>
      <PageHeader
        title="思考のフレームワーク"
        lede="アクティビスト案件を読むための型。どの案件にも共通する問いと、案件類型の地図。"
        crumbs={[
          { label: 'ホーム', to: '/' },
          { label: 'Decode' },
          { label: '分析フレーム' },
        ]}
      />

      <div className="px-shell py-8">
        {/* Framework cards */}
        <div className="grid gap-5 sm:grid-cols-2">
          {frameworks.map((fw) => (
            <Link
              key={fw.to}
              to={fw.to}
              className="group rounded-lg bg-px-fill p-6 transition-colors hover:border-px-brand"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-px-fill px-2.5 py-0.5 text-xs font-medium text-px-ink2">
                  {fw.tag}
                </span>
                <ArrowRight size={14} className="text-px-ink3 opacity-0 transition-opacity group-hover:opacity-100 group-hover:text-px-brand" />
              </div>
              <h2 className="px-h2 mb-1 transition-colors group-hover:text-px-brand">
                {fw.label}
              </h2>
              <p className="mb-3 text-xs text-px-ink3">{fw.en}</p>
              <p className="text-sm leading-relaxed text-px-ink2">{fw.desc}</p>
            </Link>
          ))}
        </div>

        {/* Case typology preview */}
        <div className="mt-10">
          <SectionTitle
            title="案件類型の概要"
            aside={
              <Link to="/frameworks/case-typology" className="hidden items-center gap-1 text-sm font-medium text-px-brand hover:text-px-brand sm:flex">
                詳細を見る
              </Link>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {caseTypologies.map((t) => (
              <div key={t.key} className="rounded-lg bg-px-fill p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-px-ink">{t.key}</h3>
                  <span className="rounded-full bg-px-fill px-2 py-0.5 text-xs text-px-ink2">
                    {t.timeHorizon.split('（')[0]}
                  </span>
                </div>
                <p className="mb-3 text-xs leading-relaxed text-px-ink3">{t.description}</p>
                <div className="space-y-1">
                  {t.examples.slice(0, 2).map((ex) => (
                    <p key={ex} className="text-xs text-px-ink3">• {ex}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
