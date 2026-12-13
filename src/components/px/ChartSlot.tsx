import { LineChart } from 'lucide-react';

/**
 * Reserved slot for the price × holding × event chart (要件定義書 4.2 / 4.7).
 * Intentionally renders NO synthetic series.
 */
export interface PricePoint {
  date: string;
  close: number;
}
export interface HoldingPoint {
  date: string;
  pct: number;
  groupId: string;
}

export default function ChartSlot({ ticker, series }: { ticker: string; series?: { price: PricePoint[]; holdings: HoldingPoint[] } }) {
  if (series && series.price.length > 0) {
    // Future: render price line + holding area + event markers here.
    return null;
  }
  return (
    <div className="flex items-start gap-3 rounded-lg border border-dashed border-px-line bg-px-ground/60 px-4 py-4">
      <LineChart size={18} className="mt-0.5 shrink-0 text-px-ink3" />
      <div className="text-sm">
        <p className="font-medium text-px-ink">株価・保有比率チャートは—</p>
        <p className="mt-0.5 text-px-ink3">
          銘柄 {ticker} の架空の推移は表示しません。
        </p>
      </div>
    </div>
  );
}
