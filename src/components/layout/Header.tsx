import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Hexagon, Search, FileText } from 'lucide-react';
import SearchDialog from './SearchDialog';

const ISHARE_LOGIN = 'https://ishare-emh.com/login';
const ISHARE_REGISTER = 'https://ishare-emh.com/register';

const NAV = [
  { label: 'ニュース', to: '/news', match: ['/news'] },
  { label: '発行体', to: '/companies', match: ['/companies'] },
  { label: 'アクティビスト', to: '/activists', match: ['/activists'] },
  { label: '助言会社', to: '/proxy-advisors', match: ['/proxy-advisors'] },
  { label: 'アナリティクス', to: '/analytics', match: ['/analytics'] },
] as const;

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (match: readonly string[]) =>
    match.some((m) => location.pathname === m || location.pathname.startsWith(m + '/'));

  const go = (path: string) => () => navigate(path);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-px-line bg-white/95 backdrop-blur">
      <div className="px-shell flex h-14 items-center gap-6">
        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Proxia ホーム">
          <Hexagon size={24} strokeWidth={1.75} className="text-px-brand" />
          <span className="font-display text-[17px] font-bold tracking-tight text-px-ink">Proxia</span>
          <span className="text-[11px] text-px-ink3">by Ishare</span>
        </Link>

        <nav className="hidden flex-1 items-center gap-0.5 lg:flex" aria-label="メイン">
          {NAV.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              className={() => `flex h-9 items-center rounded-md px-3 text-sm ${isActive(it.match) ? 'text-px-brand font-medium' : 'text-px-ink2 hover:text-px-ink'}`}
            >
              {it.label}
            </NavLink>
          ))}
          <button
            onClick={go('/campaign-materials')}
            className="ml-1 flex h-9 items-center gap-1.5 rounded-md border border-px-line px-3 text-sm text-px-ink2 hover:border-px-ink3 hover:text-px-ink"
          >
            <FileText size={14} />
            キャンペーン資料
          </button>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setSearchOpen(true)}
            className="hidden h-9 w-44 items-center gap-2 rounded-md bg-px-fill px-3 text-sm text-px-ink3 hover:border-px-ink3 md:flex"
          >
            <Search size={15} />
            <span className="flex-1 text-left">検索</span>
            <kbd className="rounded bg-px-fill px-1 text-[10px]">⌘K</kbd>
          </button>
          <button onClick={() => setSearchOpen(true)} aria-label="検索" className="rounded-md p-2 text-px-ink2 hover:bg-px-ground md:hidden">
            <Search size={18} />
          </button>
          <a
            href={ISHARE_LOGIN}
            className="hidden items-center justify-center rounded-lg border border-[#BEC9C7] bg-white px-4 py-3 text-sm font-bold text-[#171D1E] hover:border-px-ink3 sm:flex"
          >
            ログイン
          </a>
          <a
            href={ISHARE_REGISTER}
            className="hidden items-center justify-center rounded-lg px-4 py-3 text-sm font-bold text-white sm:flex"
            style={{ background: 'linear-gradient(282.87deg, #28847F, #00504D)' }}
          >
            無料登録
          </a>
          <button onClick={() => setMenuOpen((v) => !v)} aria-label="メニュー" aria-expanded={menuOpen} className="rounded-md p-2 text-px-ink2 hover:bg-px-ground lg:hidden">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="max-h-[calc(100vh-56px)] overflow-y-auto border-t border-px-line bg-white lg:hidden">
          <nav className="px-shell grid gap-5 py-4 sm:grid-cols-2" aria-label="モバイル">
            {NAV.map((it) => (
              <div key={it.to}>
                <Link to={it.to} className="block py-1 font-display text-base font-bold text-px-ink">
                  {it.label}
                </Link>
              </div>
            ))}
            <div>
              <Link to="/campaign-materials" className="block py-1 font-display text-base font-bold text-px-ink">
                キャンペーン資料
              </Link>
            </div>
            <div>
              <p className="py-1 font-display text-base font-bold text-px-ink">Ishare</p>
              <a href="https://ishare-emh.com/" className="block py-1.5 pl-3 text-sm text-px-ink2">Ishare</a>
              <a href="https://ishare-emh.com/media" className="block py-1.5 pl-3 text-sm text-px-ink2">Ishareメディア</a>
              <a href="https://deemly.ishare-emh.com" className="block py-1.5 pl-3 text-sm text-px-ink2">Deemly</a>
            </div>
            <div>
              <p className="py-1 font-display text-base font-bold text-px-ink">参考データ</p>
              <Link to="/standstill" className="block py-1.5 pl-3 text-sm text-px-ink2">スタンドスティル</Link>
              <Link to="/league-tables" className="block py-1.5 pl-3 text-sm text-px-ink2">リーグテーブル</Link>
              <Link to="/advisors" className="block py-1.5 pl-3 text-sm text-px-ink2">アドバイザー</Link>
              <Link to="/vulnerability" className="block py-1.5 pl-3 text-sm text-px-ink2">脆弱性スコア（β）</Link>
              <Link to="/watch" className="block py-1.5 pl-3 text-sm text-px-ink2">ウォッチリスト</Link>
            </div>
            <div>
              <p className="py-1 font-display text-base font-bold text-px-ink">アカウント</p>
              <a href={ISHARE_LOGIN} className="block py-1.5 pl-3 text-sm text-px-ink2">ログイン</a>
              <a href={ISHARE_REGISTER} className="block py-1.5 pl-3 text-sm text-px-ink2">無料登録</a>
              <Link to="/about" className="block py-1.5 pl-3 text-sm text-px-ink2">Proxiaについて</Link>
            </div>
          </nav>
        </div>
      )}
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
