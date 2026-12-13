import { Link, useParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { getProxyAdvisors, getProxyAdvisorDetail, lookup } from '../api';
import { useAsync } from '../hooks/useAsync';
import { useFilters } from '../components/px/ui';
import {
  Crumbs,
  DataNote,
  Empty,
  Loading,
  NotFoundBlock,
  PageHeader,
  SectionTitle,
} from '../components/px/ui';
import type { AdvisorRecRow, ProxyAdvisorStats, RecMatch, Recommendation } from '../domain/types';

/* ===================== List page ===================== */

export function ProxyAdvisorList() {
  const { data = [] } = useAsync(() => getProxyAdvisors(), []);
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: 'アナリティクス', to: '/intelligence' }, { label: '助言会社' }]}
        title="助言会社"
        lede="機関投資家に議決権行使の推奨を提供する会社です。アクティビストの株主提案の帰結を左右することがあります。"
      />
      <div className="px-shell py-8">
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((s: ProxyAdvisorStats) => (
            <AdvisorCard key={s.advisor.id} stats={s} />
          ))}
        </div>
      </div>
    </div>
  );
}

function AdvisorCard({ stats }: { stats: ProxyAdvisorStats }) {
  const a = stats.advisor;
  return (
    <Link to={`/proxy-advisors/${a.id}`} className="px-panel group p-5 hover:border-px-ink3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display text-xl font-bold text-px-ink group-hover:text-px-brand">{a.shortName}</span>
        <span className="text-xs text-px-ink3">{a.hq}　{a.founded}設立</span>
      </div>
      <p className="text-sm text-px-ink3">{a.name}</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-px-ink2">
        {a.traits.map((t) => <li key={t}>{t}</li>)}
      </ul>
      <div className="mt-4 flex gap-6 border-t border-px-line2 pt-3">
        <div>
          <p className="text-xs text-px-ink3">収録推奨</p>
          <p className="px-num text-lg font-bold text-px-ink">{stats.recCount}<span className="ml-0.5 text-sm font-normal text-px-ink2">件</span></p>
        </div>
        <div>
          <p className="text-xs text-px-ink3">推奨と結果が一致</p>
          <p className="px-num text-lg font-bold text-px-ink">
            {stats.matchCount}<span className="mx-0.5 text-sm font-normal text-px-ink2">/</span>
            <span className="text-sm font-normal text-px-ink2">{stats.recCount}件</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

/* ===================== Detail page ===================== */

export function ProxyAdvisorDetail() {
  const { id = '' } = useParams();
  const { data, loading } = useAsync(() => getProxyAdvisorDetail(id), [id]);
  const { values, set } = useFilters(['scope'] as const);
  const scope = values.scope || 'all';
  if (loading) return <Loading />;
  if (!data) return <NotFoundBlock what="助言会社" back={{ to: '/proxy-advisors', label: '助言会社一覧へ' }} />;
  const a = data.advisor;
  const rows = scope === 'activist'
    ? data.rows.filter((r) => r.proposal.proposer !== 'company')
    : scope === 'company'
    ? data.rows.filter((r) => r.proposal.proposer === 'company')
    : data.rows;
  return (
    <div>
      <div className="border-b border-px-line">
        <div className="px-shell pt-6 pb-6">
          <Crumbs items={[{ label: 'ホーム', to: '/' }, { label: '助言会社', to: '/proxy-advisors' }, { label: a.shortName }]} />
          <h1 className="px-h1">{a.shortName}</h1>
          <p className="mt-1 text-sm text-px-ink3">{a.name}　{a.hq}　{a.founded}設立</p>
          <ul className="mt-4 max-w-2xl list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-px-ink2">
            {a.traits.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <div className="mt-4 flex gap-6">
            <div>
              <p className="text-xs text-px-ink3">収録推奨</p>
              <p className="px-num text-lg font-bold text-px-ink">{data.recCount}<span className="ml-0.5 text-sm font-normal text-px-ink2">件</span></p>
            </div>
            <div>
              <p className="text-xs text-px-ink3">推奨と結果が一致</p>
              <p className="px-num text-lg font-bold text-px-ink">
                {data.matchCount}<span className="mx-0.5 text-sm font-normal text-px-ink2">/</span>
                <span className="text-sm font-normal text-px-ink2">{data.recCount}件</span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="px-shell py-10">
        <SectionTitle title="推奨の記録" aside={<span className="px-num text-px-ink3">{rows.length}件</span>} />
        <div className="mb-3 flex gap-1">
          {[
            { v: 'all', label: 'すべて' },
            { v: 'activist', label: 'アクティビスト提案' },
            { v: 'company', label: '会社提案' },
          ].map((opt) => (
            <button
              key={opt.v}
              onClick={() => set('scope', opt.v === 'all' ? '' : opt.v)}
              className={`h-8 rounded-md border px-3 text-[13px] ${scope === opt.v ? 'border-px-ink bg-px-ink text-white' : 'border-px-line text-px-ink2'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {rows.length === 0 ? (
          <Empty title="該当する推奨の記録はありません" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="px-th">総会日</th>
                  <th className="px-th">発行体</th>
                  <th className="px-th">議案</th>
                  <th className="px-th">提案者</th>
                  <th className="px-th">推奨</th>
                  <th className="px-th">結果</th>
                  <th className="px-th text-right">賛成率</th>
                  <th className="px-th">一致</th>
                  <th className="px-th">もう一方</th>
                  <th className="px-th">出典</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => <RecRow key={r.rec.id} row={r} />)}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-4">
          <DataNote>
            推奨と結果の「一致」の定義：議案の推奨（ISS・Glass Lewis ともに議案データに直接記録された推奨を使用）と、総会での結果を照合します。株主提案は賛成推奨→可決で一致、反対推奨→否決で一致。会社提案も同様です。
          </DataNote>
        </div>
      </div>
    </div>
  );
}

function RecRow({ row }: { row: AdvisorRecRow }) {
  const p = row.proposal;
  const co = lookup.company(p.ticker);
  const proposerName = p.proposer === 'company' ? '会社' : (lookup.group(p.proposer)?.shortName ?? p.proposer);
  const otherAdvisor = lookup.proxyAdvisor(row.otherAdvisorId);
  const matchColor: Record<RecMatch, string> = {
    '一致': 'bg-px-success-wash text-px-success',
    '不一致': 'bg-px-error-wash text-px-error',
  };
  return (
    <tr className="hover:bg-px-ground/60">
      <td className="px-td whitespace-nowrap px-num">
        {p.meetingDate.replace(/-/g, '.')}
        <span className="ml-1 text-xs text-px-ink3">{p.meetingType === 'AGM' ? '定時' : '臨時'}</span>
      </td>
      <td className="px-td whitespace-nowrap">
        {co ? (
          <Link to={`/companies/${p.ticker}`} className="font-medium text-px-ink hover:text-px-brand">{co.name}</Link>
        ) : (
          <span className="text-px-ink2" title="DB未収録">{p.ticker}</span>
        )}
      </td>
      <td className="px-td text-sm" style={{ minWidth: 280, maxWidth: 400 }}>
        <p className="text-px-ink">{p.title}</p>
        <p className="text-xs text-px-ink3">{p.itemNo}</p>
        {p.note && <p className="mt-0.5 line-clamp-2 text-xs text-px-ink3" title={p.note}>{p.note}</p>}
      </td>
      <td className="px-td whitespace-nowrap text-sm text-px-ink2">{proposerName}</td>
      <td className="px-td whitespace-nowrap"><RecPill rec={row.rec.advisorId === 'iss' ? p.iss : p.glassLewis} /></td>
      <td className="px-td whitespace-nowrap text-sm">{p.result ?? '—'}</td>
      <td className="px-td text-right px-num">{p.forPct !== undefined ? `${p.forPct.toFixed(2)}%` : '—'}</td>
      <td className="px-td whitespace-nowrap">
        <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ${matchColor[row.match]}`}>{row.match}</span>
      </td>
      <td className="px-td whitespace-nowrap text-sm">
        {otherAdvisor && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-px-ink3">{otherAdvisor.shortName}</span>
            {row.otherRec ? <RecPill rec={row.otherRec} /> : <span className="text-xs text-px-ink3">—</span>}
          </div>
        )}
      </td>
      <td className="px-td">
        {p.source && p.source.startsWith('http') ? (
          <a href={p.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-link text-xs">
            開く <ExternalLink size={11} />
          </a>
        ) : p.source ? (
          (() => {
            const urlMatch = p.source.match(/https?:\/\/\S+/);
            if (urlMatch) {
              return (
                <a href={urlMatch[0]} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-link text-xs">
                  開く <ExternalLink size={11} />
                </a>
              );
            }
            return <span className="text-xs text-px-ink3">—</span>;
          })()
        ) : (
          <span className="text-xs text-px-ink3">—</span>
        )}
      </td>
    </tr>
  );
}

function RecPill({ rec }: { rec?: Recommendation }) {
  if (!rec) return <span className="text-xs text-px-ink3">—</span>;
  const cls = rec === '賛成' ? 'bg-px-success-wash text-px-success' : rec === '反対' ? 'bg-px-error-wash text-px-error' : 'bg-px-ground text-px-ink2';
  return <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium ${cls}`}>{rec}</span>;
}
