import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '../components/px/ui';

/* 404 page — simple v2 layout. A single breadcrumb back home is enough. */

export default function NotFound() {
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }]}
        title="ページが見つかりません"
        lede="お探しのページは移動または削除された可能性があります。URLが古いか、データベースに未登録の可能性があります。"
      >
        <div className="mt-6 flex flex-col items-start gap-2">
          <span className="px-num text-6xl font-bold text-px-line2">404</span>
          <Link to="/" className="px-btn-primary">
            <ArrowLeft size={14} />
            ホームへ戻る
          </Link>
        </div>
      </PageHeader>
    </div>
  );
}
