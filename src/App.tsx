import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { Loading } from './components/px/ui';
import { lookup } from './api';

const Home = lazy(() => import('./pages/Home'));
const Activists = lazy(() => import('./pages/Activists'));
const ActivistDetail = lazy(() => import('./pages/ActivistDetail'));
const Companies = lazy(() => import('./pages/Companies'));
const CompanyDetail = lazy(() => import('./pages/CompanyDetail'));
const Advisors = lazy(() => import('./pages/Advisors'));
const AdvisorDetail = lazy(() => import('./pages/AdvisorDetail'));
const Vulnerability = lazy(() => import('./pages/Vulnerability'));
const Standstill = lazy(() => import('./pages/Standstill'));
const StandstillDetail = lazy(() => import('./pages/StandstillDetail'));
const LeagueTables = lazy(() => import('./pages/LeagueTables'));
const Watch = lazy(() => import('./pages/Watch'));
const Library = lazy(() => import('./pages/Library'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Activity = lazy(() => import('./pages/Activity'));
const Search = lazy(() => import('./pages/Search'));
const Analytics = lazy(() => import('./pages/Analytics'));
const CompareActivists = lazy(() => import('./pages/CompareActivists'));
const ProxyAdvisorList = lazy(() => import('./pages/ProxyAdvisors').then((m) => ({ default: m.ProxyAdvisorList })));
const ProxyAdvisorDetail = lazy(() => import('./pages/ProxyAdvisors').then((m) => ({ default: m.ProxyAdvisorDetail })));

function CaseRedirect() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  useEffect(() => {
    const id = lookup.resolveCaseId(slug);
    if (!id) {
      navigate('/companies', { replace: true });
      return;
    }
    const c = lookup.campaign(id);
    if (!c) {
      navigate('/companies', { replace: true });
      return;
    }
    const ticker = c.tickers[0];
    if (!ticker) {
      navigate('/companies', { replace: true });
      return;
    }
    navigate(`/companies/${ticker}#ac-${c.groupId}`, { replace: true });
  }, [slug, navigate]);
  return <Loading />;
}

function ActivityRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    navigate(`/news${location.search}`, { replace: true });
  }, [location.search, navigate]);
  return <Loading />;
}

function IntelligenceRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const rest = location.pathname.replace(/^\/intelligence/, '');
    navigate(`/analytics${rest}${location.search}`, { replace: true });
  }, [location.pathname, location.search, navigate]);
  return <Loading />;
}

function LibraryRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/campaign-materials', { replace: true });
  }, [navigate]);
  return <Loading />;
}

function SubscribeRedirect() {
  useEffect(() => {
    window.location.replace('https://ishare-emh.com/register');
  }, []);
  return <Loading />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="news" element={<Activity />} />
            <Route path="activity" element={<ActivityRedirect />} />
            <Route path="search" element={<Search />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="analytics/compare/activists" element={<CompareActivists />} />
            <Route path="intelligence" element={<IntelligenceRedirect />} />
            <Route path="intelligence/*" element={<IntelligenceRedirect />} />
            <Route path="proxy-advisors" element={<ProxyAdvisorList />} />
            <Route path="proxy-advisors/:id" element={<ProxyAdvisorDetail />} />
            <Route path="data" element={<Navigate to="/about#data" replace />} />
            <Route path="cases" element={<Navigate to="/companies" replace />} />
            <Route path="cases/:slug" element={<CaseRedirect />} />
            <Route path="activists" element={<Activists />} />
            <Route path="activists/:slug" element={<ActivistDetail />} />
            <Route path="companies" element={<Companies />} />
            <Route path="companies/:ticker" element={<CompanyDetail />} />
            <Route path="advisors" element={<Advisors />} />
            <Route path="advisors/:slug" element={<AdvisorDetail />} />
            <Route path="vulnerability" element={<Vulnerability />} />
            <Route path="standstill" element={<Standstill />} />
            <Route path="standstill/:id" element={<StandstillDetail />} />
            <Route path="league-tables" element={<LeagueTables />} />
            <Route path="decode" element={<Navigate to="/" replace />} />
            <Route path="decode/:slug" element={<Navigate to="/" replace />} />
            <Route path="frameworks" element={<Navigate to="/" replace />} />
            <Route path="frameworks/*" element={<Navigate to="/" replace />} />
            <Route path="watch" element={<Watch />} />
            <Route path="campaign-materials" element={<Library />} />
            <Route path="library" element={<LibraryRedirect />} />
            <Route path="about" element={<About />} />
            <Route path="subscribe" element={<SubscribeRedirect />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
