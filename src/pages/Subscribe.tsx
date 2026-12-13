import { Check, ArrowRight, Zap, Building2, User, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import NewsletterSignup from '../components/ui/NewsletterSignup';
import { PageHeader, SectionTitle } from '../components/px/ui';

/* Subscribe page — visual upgrade to v2 tokens only. Pricing plans, stats,
 * newsletter CTA and FAQ content are unchanged. */

const plans = [
  {
    name: 'Free',
    nameJp: '無料',
    icon: BookOpen,
    price: '¥0',
    period: '/月',
    description: '基本的な案件情報とニュースレター。まずはここから。',
    features: [
      'ニュースレター 週1通',
      'Cases 一覧（全171件）',
      'Activists ディレクトリ',
      '基本 Decode 記事（公開分）',
      'Frameworks 入門',
    ],
    cta: '無料で始める',
    ctaHref: '#newsletter',
    highlight: false,
    badge: null as string | null,
  },
  {
    name: 'Reader',
    nameJp: '個人読者',
    icon: User,
    price: '¥1,980',
    period: '/月',
    description: '全Decode記事と予測。個人の投資・分析に必要なすべて。',
    features: [
      'Freeのすべて',
      '全 Decode 記事（制限なし）',
      "What's Next 予測（全案件）",
      'Library 全アクセス',
      '月次まとめレポート',
      'Case 詳細（全議案）',
    ],
    cta: 'Reader プランを始める',
    ctaHref: '#',
    highlight: true,
    badge: 'おすすめ',
  },
  {
    name: 'Analyst',
    nameJp: 'アナリスト',
    icon: Zap,
    price: '¥9,800',
    period: '/月',
    description: 'AGMアラート・深掘りブリーフィング・データエクスポート。本格的な分析業務に。',
    features: [
      'Readerのすべて',
      'AGM・TOB リアルタイムアラート',
      '個別ブリーフィング 月1回',
      'キャンペーン CSV エクスポート',
      'Tear Sheet（Tier S 15社）',
      '優先サポート',
    ],
    cta: 'Analyst プランを始める',
    ctaHref: '#',
    highlight: false,
    badge: 'NEW',
  },
  {
    name: 'Pro',
    nameJp: '法人・チーム',
    icon: Building2,
    price: '¥48,000',
    period: '/月〜',
    description: '法人・チーム向け。ホワイトラベルレポートとカスタム調査依頼付き。',
    features: [
      'Analystのすべて',
      'チーム5名まで（追加可）',
      'ホワイトラベル月次レポート',
      '個別案件調査依頼（月2件）',
      'データ API アクス（準備中）',
      '請求書払い対応',
    ],
    cta: 'お問い合わせ',
    ctaHref: 'mailto:editorial@decode.market',
    highlight: false,
    badge: null,
  },
];

const stats = [
  { label: '掲載案件', value: '171件' },
  { label: 'アクティビスト', value: '47社' },
  { label: 'Decode 記事', value: '随時追加' },
];

const faqs = [
  { q: '支払い方法は？', a: 'クレジットカード（Visa / Mastercard / JCB）に対応予定です。法人プランは請求書払いも可能です。' },
  { q: '途中でプランを変更できますか？', a: 'いつでもプランの変更・解約が可能です。解約は当月末をもって有効となります。' },
  { q: 'Analyst プランのアラートはどんな形式ですか？', a: 'AGM・TOB開始など重要なニュース発生時にメール通知します。Slack連携も対応予定です。' },
  { q: '法人プランの詳細を知りたい', a: 'editorial@decode.market までお問い合わせください。チーム人数・利用用途に応じてご提案します。' },
  { q: '記事の引用・転載について', a: '出典明記のうえでの引用は歓迎します。全文転載・商用利用については個別にご相談ください。' },
];

export default function Subscribe() {
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: '購読' }]}
        title="構造で読む、深さを選ぶ"
        lede="速報はいらない。「なぜ」と「次」だけが必要なら、Proxiaはあなたのために書かれています。"
      />

      <div className="px-shell py-8">
        {/* Pricing — 4 plans */}
        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => {
            const Icon = plan.icon;
            return (
              <div
                key={plan.name}
                className={`flex flex-col rounded-md border ${
                  plan.highlight ? 'border-px-brand ring-1 ring-px-brand' : 'border-px-line bg-white'
                }`}
              >
                {plan.badge ? (
                  <div
                    className={`rounded-t-md py-1.5 text-center text-xs font-semibold ${
                      plan.highlight ? 'bg-px-brand text-white' : 'bg-px-ground text-px-brand'
                    }`}
                  >
                    {plan.badge}
                  </div>
                ) : (
                  <div className="h-8 rounded-t-md" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-4">
                    <div className="mb-3 flex items-center gap-2">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                          plan.highlight ? 'bg-px-brand' : 'bg-px-ground'
                        }`}
                      >
                        <Icon size={15} className={plan.highlight ? 'text-white' : 'text-px-brand'} />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold leading-tight text-px-ink">{plan.name}</h2>
                        <span className="text-xs text-px-ink3">{plan.nameJp}</span>
                      </div>
                    </div>
                    <div className="mb-2 flex items-baseline gap-1">
                      <span className="px-num text-2xl font-bold text-px-ink">{plan.price}</span>
                      <span className="text-xs text-px-ink3">{plan.period}</span>
                    </div>
                    <p className="text-xs leading-relaxed text-px-ink3">{plan.description}</p>
                  </div>
                  <ul className="mb-5 flex-1 space-y-2">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-px-ink">
                        <Check size={12} className="mt-0.5 shrink-0 text-px-brand" />
                        {feat}
                      </li>
                    ))}
                  </ul>
                  {plan.ctaHref === '#newsletter' ? (
                    <a
                      href="#newsletter"
                      className="block w-full rounded-md border border-px-line py-2.5 text-center text-sm font-medium text-px-ink transition-colors hover:border-px-ink3"
                    >
                      {plan.cta}
                    </a>
                  ) : plan.ctaHref === '#' ? (
                    <button
                      className={`w-full rounded-md py-2.5 text-sm font-medium transition-colors ${
                        plan.highlight
                          ? 'bg-px-brand text-white hover:bg-px-brand-ink'
                          : 'border border-px-line text-px-ink hover:border-px-ink3'
                      }`}
                    >
                      {plan.cta}
                    </button>
                  ) : (
                    <a
                      href={plan.ctaHref}
                      className="block w-full rounded-md border border-px-line py-2.5 text-center text-sm font-medium text-px-ink transition-colors hover:border-px-ink3"
                    >
                      {plan.cta}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Feature comparison note */}
        <div className="mb-10 rounded-md bg-px-fill p-5">
          <div className="grid gap-4 text-center text-sm sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="px-num text-xl font-bold text-px-brand">{s.value}</p>
                <p className="mt-0.5 text-xs text-px-ink3">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter CTA */}
        <div id="newsletter" className="mx-auto mb-10 max-w-xl text-center">
          <SectionTitle title="まず無料で試す" />
          <p className="px-lede mb-5">週1通のニュースレターは完全無料です。</p>
          <div className="flex justify-center">
            <NewsletterSignup variant="inline" />
          </div>
        </div>

        {/* FAQ */}
        <div className="mx-auto max-w-xl">
          <h2 className="px-h2 mb-5 text-center">よくある質問</h2>
          <div className="overflow-hidden rounded-md border border-px-line">
            {faqs.map((faq, i) => (
              <details key={faq.q} className={`group ${i < faqs.length - 1 ? 'border-b border-px-line' : ''}`}>
                <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-medium text-px-ink transition-colors hover:bg-px-ground/60">
                  {faq.q}
                  <ArrowRight size={14} className="shrink-0 text-px-ink3 transition-transform group-open:rotate-90" />
                </summary>
                <div className="px-5 pb-4">
                  <p className="px-lede">{faq.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* CTA bottom */}
        <div className="mt-10 text-center">
          <Link to="/decode" className="inline-flex items-center gap-2 text-sm font-medium text-px-brand hover:underline">
            まず無料の Decode 記事を読む <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
