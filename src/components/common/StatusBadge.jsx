import React from 'react';
import {
  Clock,
  Coffee,
  CheckCircle2,
  BadgeCheck,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { ORDER_STATUS_META } from '../../data/initialData';

const STATUS_ICONS = {
  unpaid: AlertCircle,
  pending: Clock,
  processing: Coffee,
  ready: CheckCircle2,
  completed: BadgeCheck,
  cancelled: XCircle,
};

export default function StatusBadge({ status, size = 'md' }) {
  const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending;
  const Icon = STATUS_ICONS[status] || Clock;
  const sizeClass =
    size === 'sm'
      ? 'px-2.5 py-1 text-[11px] gap-1'
      : 'px-3 py-1.5 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border leading-none whitespace-nowrap ${meta.bgClass} ${sizeClass}`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} strokeWidth={2} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
