import { BarList } from '@/components/charts/bar-list';
import { ColumnChart } from '@/components/charts/column-chart';
import { formatMoneyShort, formatNumber } from '@/lib/format-values';
import { formatCell } from '../utils/format-cell';

const RANKED_ROWS = 8;

export function ReportChart({ report, rows }) {
  const { chart } = report;

  if (chart.type === 'ranked') {
    const top = rows.toSorted((a, b) => b[chart.key] - a[chart.key]).slice(0, RANKED_ROWS);
    return (
      <BarList
        rows={top.map((row) => ({ key: row.id, label: row[chart.nameKey], value: row[chart.key] }))}
        formatValue={(value) => formatCell(chart.kind, value)}
      />
    );
  }
  return (
    <ColumnChart
      data={rows}
      xKey={chart.xKey}
      series={chart.series}
      formatX={(value) => formatCell(chart.xKind, value)}
      formatValue={(value) => formatCell(chart.kind, value)}
      formatAxis={chart.kind === 'money' ? formatMoneyShort : formatNumber}
      label={report.title}
    />
  );
}
