import { formatEnumLabel } from '@/lib/entity';
import {
  formatDay,
  formatMoney,
  formatMonth,
  formatNumber,
  formatPercent,
  formatQuantity
} from '@/lib/format-values';

const FORMATS = {
  money: formatMoney,
  number: formatNumber,
  percent: formatPercent,
  day: formatDay,
  month: formatMonth,
  label: formatEnumLabel,
  status: formatEnumLabel,
  quantity: (value, row) => formatQuantity(value, row.unit),
  text: (value) => value || '—'
};

const RIGHT_ALIGNED = ['money', 'number', 'percent', 'quantity'];

export const formatCell = (kind, value, row = {}) => FORMATS[kind](value, row);
export const isNumeric = (kind) => RIGHT_ALIGNED.includes(kind);
