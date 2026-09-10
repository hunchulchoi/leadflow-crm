/**
 * LeadFlow CRM Design System Tokens
 * Follows Korean CRM MVP design specifications:
 * - Operate mode: light UI, high legibility, clean visual hierarchy
 * - Unified chart colors across all reports (canonical attribution)
 * - Accessible status indicators (color + text label + icon)
 * - Tabular numbers for financial & metric values
 */

export const CHART_COLORS = {
  lead: "#2563EB", // 신규 리드 (Blue 600)
  contact: "#0D9488", // 유효 통화 (Teal 600)
  quote: "#D97706", // 견적 발송 (Amber 600)
  contract: "#059669", // 계약 완료 (Emerald 600)
  delivery: "#7C3AED", // 출고 완료 (Violet 600)
  cancelled: "#DC2626", // 취소 계약 (Red 600)
  openPool: "#EA580C", // 오픈DB (Orange 600)
} as const;

export const STATUS_TOKENS = {
  // 리드 기본 상태
  UNASSIGNED: {
    label: "미배정",
    bg: "bg-slate-100",
    text: "text-slate-700",
    border: "border-slate-300",
  },
  ASSIGNED: {
    label: "배정 완료",
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
  },
  CONSULTING: {
    label: "상담 중",
    bg: "bg-sky-50",
    text: "text-sky-700",
    border: "border-sky-200",
  },
  QUOTE_SENT: {
    label: "견적 발송",
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
  },
  OPEN_POOL: {
    label: "오픈DB",
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
  },
  CONTRACT_IN_PROGRESS: {
    label: "계약 진행",
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    border: "border-indigo-200",
  },
  CONTRACT_COMPLETED: {
    label: "계약 완료",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
  },
  CONTRACT_CANCELLED: {
    label: "계약 취소",
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
  },
  DELIVERY_PENDING: {
    label: "출고 대기",
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
  },
  DELIVERY_COMPLETED: {
    label: "출고 완료",
    bg: "bg-violet-50",
    text: "text-violet-700",
    border: "border-violet-200",
  },
} as const;

export const ROLE_LABELS = {
  ADMIN: "관리자",
  SALES_REP: "영업사원",
} as const;

export const LEAD_STATUS_LABELS: Record<string, string> = {
  NEW: "신규",
  UNASSIGNED: "미배정",
  ASSIGNED: "배정 완료",
  IN_CONTACT: "상담 중",
  QUOTE_SENT: "견적 발송",
  OPEN_POOL: "오픈DB",
  CONTRACTED: "계약 완료",
  DELIVERED: "출고 완료",
  CANCELLED: "취소",
};

export const CONSULTATION_TYPE_LABELS: Record<string, string> = {
  CALL_ATTEMPT: "전화 시도",
  CALL_SUCCESS: "통화 성공",
  ABSENCE_1: "1차 부재",
  ABSENCE_2: "2차 부재",
  ABSENCE_3: "3차 부재",
  CALLBACK_SCHEDULED: "재통화 예약",
  QUOTE_SENT: "견적 발송",
  IN_CONSULTATION: "상담 진행",
  NO_INTEREST: "진행 의사 없음",
  MEMO: "메모",
};

export const OPEN_POOL_EVENT_LABELS: Record<string, string> = {
  AUTO_OPEN: "자동 전환",
  MANUAL_OPEN: "수동 전환",
  PICK: "Pick 완료",
  REOPEN: "재오픈",
};

export const CONTRACT_STATUS_LABELS: Record<string, string> = {
  IN_PROGRESS: "진행",
  COMPLETED: "완료",
  CANCELLED: "취소",
};
