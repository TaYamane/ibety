// 表示用フォーマット関数

import { ApplicationStatus, Opportunity, OpportunityStatus, OpportunityType } from '@/types';
import { colors } from '@/lib/theme';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '日程調整中';
  const d = new Date(dateStr + 'T00:00:00');
  return `${d.getMonth() + 1}/${d.getDate()}(${WEEKDAYS[d.getDay()]})`;
}

export function formatDateRange(opp: Pick<Opportunity, 'start_date' | 'end_date'>): string {
  if (!opp.start_date) return '日程調整中（常設など）';
  if (!opp.end_date || opp.end_date === opp.start_date) {
    return formatDate(opp.start_date);
  }
  return `${formatDate(opp.start_date)} 〜 ${formatDate(opp.end_date)}`;
}

export function formatYen(amount?: number | null): string {
  if (amount == null) return '—';
  return `¥${amount.toLocaleString('ja-JP')}`;
}

export const statusLabel: Record<OpportunityStatus, string> = {
  open: '出店募集中',
  closed: '募集締切',
  draft: '下書き',
  ended: '開催終了',
  cancelled: '中止',
};

export const opportunityTypeLabel: Record<OpportunityType, string> = {
  event: 'イベント',
  permanent: '常設出店',
  school: '学校',
  mall: '商業施設',
  office: 'オフィス',
  public_space: '公共スペース',
};

// ---- 応募ステータス ----------------------------------------------------------

// 「応募中（再応募不可）」とみなすアクティブな状態
export const ACTIVE_APPLICATION_STATUSES: ApplicationStatus[] = [
  'pending',
  'accepted',
  'cancel_requested',
];

export function isActiveApplication(status: ApplicationStatus): boolean {
  return ACTIVE_APPLICATION_STATUSES.includes(status);
}

export const applicationStatusLabel: Record<ApplicationStatus, string> = {
  pending: '申込中',
  accepted: '出店確定',
  rejected: '見送り',
  cancelled_by_vendor: '出店者キャンセル',
  cancel_requested: 'キャンセル申請中',
  cancelled_after_acceptance: '確定後キャンセル',
  no_show: '無断キャンセル',
};

export const applicationStatusColor: Record<ApplicationStatus, string> = {
  pending: colors.orange,
  accepted: colors.green,
  rejected: colors.textLight,
  cancelled_by_vendor: colors.textLight,
  cancel_requested: colors.orange,
  cancelled_after_acceptance: colors.danger,
  no_show: colors.danger,
};
