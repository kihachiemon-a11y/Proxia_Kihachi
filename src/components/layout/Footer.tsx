import { Link } from 'react-router-dom';
import { Hexagon } from 'lucide-react';
import { lookup } from '../../api';

export default function Footer() {
  const meta = lookup.meta();
  return (
    <footer className="mt-20 border-t border-px-line bg-px-ground">
      <div className="px-shell py-12">
        <div className="grid gap-10 md:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div>
            <div className="flex items-center gap-2">
              <Hexagon size={22} strokeWidth={1.75} className="text-px-brand" />
              <span className="font-display text-base font-bold text-px-ink">Proxia</span>
              <span className="text-xs text-px-ink3">by Ishare</span>
            </div>
            <p className="mt-4 text-xs text-px-ink3 px-num">
              最終更新 {meta.asOf}
            </p>
            <Link to="/about#data" className="mt-2 inline-block text-xs px-link">
              データの作り方と既知の制約
            </Link>
          </div>
          {[
            { title: 'データベース', links: [['発行体', '/companies'], ['アクティビスト', '/activists'], ['ニュース', '/news'], ['助言会社', '/proxy-advisors']] },
            { title: 'アナリティクス', links: [['アナリティクス', '/analytics'], ['アクティビストを比較', '/analytics/compare/activists']] },
            { title: '参考データ', links: [['スタンドスティル', '/standstill'], ['リーグテーブル', '/league-tables'], ['アドバイザー', '/advisors'], ['脆弱性スコア（β）', '/vulnerability'], ['ウォッチリスト', '/watch']] },
            { title: 'Ishare', links: [['Ishare', 'https://ishare-emh.com/'], ['Ishareメディア', 'https://ishare-emh.com/media'], ['Deemly', 'https://deemly.ishare-emh.com']] },
          ].map((col) => (
            <div key={col.title}>
              <p className="text-sm font-medium text-px-ink">{col.title}</p>
              <ul className="mt-3 space-y-2">
                {col.links.map(([label, to]) => (
                  <li key={to}>
                    {to.startsWith('http') ? (
                      <a href={to} className="text-sm text-px-ink2 hover:text-px-brand">{label}</a>
                    ) : (
                      <Link to={to} className="text-sm text-px-ink2 hover:text-px-brand">{label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-px-line pt-5 text-xs text-px-ink3 sm:flex-row sm:justify-between">
          <span>© 2026 Proxia by Ishare</span>
          <span className="max-w-2xl sm:text-right">
            掲載情報は公開資料に基づく整理であり、投資助言ではありません。保有比率は開示時点の値で、現在の保有状況を示すものではありません。
          </span>
        </div>
      </div>
    </footer>
  );
}
