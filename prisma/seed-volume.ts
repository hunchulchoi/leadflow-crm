import {
  AssignmentType,
  ConsultationType,
  ContractStatus,
  DeliveryStatus,
  LeadStatus,
  OpenPoolEventType,
} from "@prisma/client";
import type { PrismaClient } from "@prisma/client";

export const SEED_DEMO_PREFIX = "LF-DEMO-";

const NAMES = [
  "강민호", "한소영", "오태준", "윤서아", "임도윤", "배지훈", "신하은", "문재원",
  "조은채", "권시우", "황예린", "남도현", "송지우", "백승민", "허유나", "안준혁",
  "노하늘", "전민재", "고수아", "양지호", "서지안", "배수현", "유하린", "하은우",
];
const CARS = [
  { model: "그랜저 GN7", trim: "1.6T 익스클루시브", rental: "장기렌트" },
  { model: "쏘렌토 하이브리드", trim: "1.6T 시그니처", rental: "장기렌트" },
  { model: "카니발", trim: "9인승 시그니처", rental: "장기렌트" },
  { model: "아반떼 하이브리드", trim: "인스퍼레이션", rental: "장기렌트" },
  { model: "스포티지", trim: "노블레스", rental: "장기렌트" },
  { model: "아이오닉 5", trim: "롱레인지", rental: "장기렌트" },
  { model: "팰리세이드", trim: "캘리그래피", rental: "운용리스" },
  { model: "GV70", trim: "2.5T AWD", rental: "장기렌트" },
];
const MEDIA = [
  { media: "네이버", campaign: "2026-가을-그랜저특가", creative: "파워링크_검색A", weight: 34 },
  { media: "카카오", campaign: "2026-쏘렌토-패밀리특가", creative: "비즈보드_패밀리", weight: 24 },
  { media: "메타", campaign: "2026-제네시스-프리미엄", creative: "릴스_프리미엄", weight: 18 },
  { media: "틱톡", campaign: "2026-숏폼-신차", creative: "스파클광고_15s", weight: 10 },
  { media: "지인소개", campaign: "기존고객소개", creative: "구두추천", weight: 8 },
  { media: "유튜브오가닉", campaign: "2026-신차시승리뷰", creative: "고정댓글", weight: 6 },
] as const;

type Path = "open" | "picked" | "cancelled" | "delivered" | "contracted" | "quoted" | "contact" | "assigned";

export type DemoLeadPlan = {
  id: string;
  createdAt: Date;
  path: Path;
  media: (typeof MEDIA)[number]["media"];
  campaign: string;
  creative: string;
  name: string;
  car: (typeof CARS)[number];
  repIndex: number;
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted(rng: () => number) {
  const total = MEDIA.reduce((sum, row) => sum + row.weight, 0);
  let cursor = rng() * total;
  for (const row of MEDIA) {
    cursor -= row.weight;
    if (cursor <= 0) return row;
  }
  return MEDIA[0];
}

function seoulInstant(year: number, month: number, day: number, hour: number, minute: number) {
  return new Date(Date.UTC(year, month - 1, day, hour - 9, minute, 0));
}

function choosePath(rng: () => number): Path {
  const roll = rng();
  if (roll < 0.08) return "open";
  if (roll < 0.16) return "picked";
  if (roll < 0.24) return "cancelled";
  if (roll < 0.36) return "delivered";
  if (roll < 0.48) return "contracted";
  if (roll < 0.68) return "quoted";
  if (roll < 0.88) return "contact";
  return "assigned";
}

/** 8월 32건 + 9월 48건. 시드 고정. */
export function planDemoLeads(seed = 20260910): DemoLeadPlan[] {
  const rng = mulberry32(seed);
  const plans: DemoLeadPlan[] = [];
  const specs = [
    { year: 2026, month: 8, count: 32, startDay: 4 },
    { year: 2026, month: 9, count: 48, startDay: 1 },
  ];
  let sequence = 1;
  for (const spec of specs) {
    for (let i = 0; i < spec.count; i += 1) {
      const day = spec.startDay + Math.floor((i / spec.count) * (spec.month === 8 ? 26 : 9));
      const source = pickWeighted(rng);
      const padded = String(sequence).padStart(3, "0");
      plans.push({
        id: `${SEED_DEMO_PREFIX}${spec.year}${String(spec.month).padStart(2, "0")}-${padded}`,
        createdAt: seoulInstant(spec.year, spec.month, Math.min(day, spec.month === 8 ? 30 : 9), 9 + (i % 8), 10 + (i % 40)),
        path: choosePath(rng),
        media: source.media,
        campaign: source.campaign,
        creative: source.creative,
        name: NAMES[i % NAMES.length],
        car: CARS[i % CARS.length],
        repIndex: i % 3,
      });
      sequence += 1;
    }
  }
  return plans;
}

export async function cleanupDemoVolume(prisma: PrismaClient) {
  await prisma.lead.deleteMany({ where: { id: { startsWith: SEED_DEMO_PREFIX } } });
}

export async function seedDemoVolume(
  prisma: PrismaClient,
  reps: [{ id: string }, { id: string }, { id: string }],
) {
  const plans = planDemoLeads();
  for (const [index, plan] of plans.entries()) {
    const assignee = reps[plan.repIndex];
    const phone = `0109${String(1000000 + index).slice(-7)}`;
    const picker = reps[(plan.repIndex + 1) % 3];
    const events = consultationFor(plan, assignee.id);
    const openEvents = openPoolFor(plan, picker.id);
    const assignments = assignmentFor(plan, assignee.id, picker.id);
    const status = statusFor(plan.path);
    await prisma.lead.create({
      data: {
        id: plan.id,
        status,
        version: 1,
        assignedUserId: plan.path === "open" ? null : plan.path === "picked" ? reps[(plan.repIndex + 1) % 3].id : assignee.id,
        openPoolRound: plan.path === "open" || plan.path === "picked" ? 1 : 0,
        createdAt: plan.createdAt,
        updatedAt: new Date(plan.createdAt.getTime() + 36 * 60 * 60 * 1000),
        contact: {
          create: {
            name: plan.name,
            encryptedPhone: `enc_v1:aes256gcm:demo_${phone}`,
            phoneHash: `hash_sha256_demo_${phone}`,
          },
        },
        vehicle: {
          create: {
            carModel: plan.car.model,
            trim: plan.car.trim,
            rentalType: plan.car.rental,
            preferredTerm: 48,
          },
        },
        sources: {
          create: {
            media: plan.media,
            campaign: plan.campaign,
            creative: plan.creative,
            externalId: `demo_${plan.id}`,
            isFirstTouch: true,
            rawPayload: { synthetic: true, seed: "leadflow-demo-volume" },
            createdAt: plan.createdAt,
          },
        },
        assignments: { create: assignments },
        consultationEvents: events.length ? { create: events } : undefined,
        openPoolEvents: openEvents.length ? { create: openEvents } : undefined,
        contracts: contractFor(plan, assignee.id),
      },
    });
  }
  return plans.length;
}

function statusFor(path: Path): LeadStatus {
  if (path === "open") return LeadStatus.OPEN_POOL;
  if (path === "picked") return LeadStatus.IN_CONTACT;
  if (path === "cancelled") return LeadStatus.CANCELLED;
  if (path === "delivered") return LeadStatus.DELIVERED;
  if (path === "contracted") return LeadStatus.CONTRACTED;
  if (path === "quoted") return LeadStatus.QUOTE_SENT;
  if (path === "contact") return LeadStatus.IN_CONTACT;
  return LeadStatus.ASSIGNED;
}

function hoursAfter(base: Date, hours: number) {
  return new Date(base.getTime() + hours * 60 * 60 * 1000);
}

function assignmentFor(plan: DemoLeadPlan, assigneeId: string, pickerId: string) {
  const first = {
    assigneeId,
    type: AssignmentType.AUTO,
    round: 1,
    reason: "데모 볼륨 시드 자동 배정",
    occurredAt: plan.createdAt,
  };
  if (plan.path !== "picked") return [first];
  return [
    first,
    {
      assigneeId: pickerId,
      previousAssigneeId: assigneeId,
      type: AssignmentType.OPEN_PICK,
      round: 2,
      reason: "데모 오픈DB Pick",
      occurredAt: hoursAfter(plan.createdAt, 28),
    },
  ];
}

function consultationFor(plan: DemoLeadPlan, userId: string) {
  const t0 = hoursAfter(plan.createdAt, 1);
  if (plan.path === "assigned") {
    return [{ userId, type: ConsultationType.CALL_ATTEMPT, memo: "합성 시드 최초 연락 시도", occurredAt: t0 }];
  }
  if (plan.path === "open" || plan.path === "picked") {
    return [
      { userId, type: ConsultationType.ABSENCE_1, memo: "합성 시드 1차 부재", occurredAt: t0 },
      { userId, type: ConsultationType.ABSENCE_2, memo: "합성 시드 2차 부재", occurredAt: hoursAfter(plan.createdAt, 5) },
      { userId, type: ConsultationType.ABSENCE_3, memo: "합성 시드 3차 부재", occurredAt: hoursAfter(plan.createdAt, 22) },
    ];
  }
  const success = [{ userId, type: ConsultationType.CALL_SUCCESS, memo: "합성 시드 유효 통화", channel: "전화", occurredAt: t0 }];
  if (plan.path === "contact") return success;
  return [
    ...success,
    { userId, type: ConsultationType.QUOTE_SENT, memo: "합성 시드 견적 발송", channel: "카카오톡", occurredAt: hoursAfter(plan.createdAt, 8) },
  ];
}

function openPoolFor(plan: DemoLeadPlan, userId: string) {
  if (plan.path !== "open" && plan.path !== "picked") return [];
  const opened = [{ type: OpenPoolEventType.AUTO_OPEN, round: 1, reason: "THIRD_ABSENCE", occurredAt: hoursAfter(plan.createdAt, 22) }];
  if (plan.path === "open") return opened;
  return [...opened, { type: OpenPoolEventType.PICK, round: 1, userId, reason: "데모 Pick", occurredAt: hoursAfter(plan.createdAt, 28) }];
}

function contractFor(plan: DemoLeadPlan, ownerId: string) {
  if (plan.path !== "cancelled" && plan.path !== "delivered" && plan.path !== "contracted") return undefined;
  const amount = 28000000 + plan.repIndex * 4000000;
  const revenue = plan.path === "cancelled" ? 0 : 1600000 + plan.repIndex * 200000;
  const margin = plan.path === "cancelled" ? 0 : 700000 + plan.repIndex * 120000;
  return {
    create: {
      contractOwnerId: ownerId,
      status: plan.path === "cancelled" ? ContractStatus.CANCELLED : ContractStatus.COMPLETED,
      contractAmount: amount,
      revenue,
      contributionMargin: margin,
      contractDate: hoursAfter(plan.createdAt, 48),
      cancelledAt: plan.path === "cancelled" ? hoursAfter(plan.createdAt, 72) : undefined,
      cancelReason: plan.path === "cancelled" ? "합성 시드 심사 부결" : undefined,
      delivery:
        plan.path === "delivered"
          ? {
              create: {
                status: DeliveryStatus.COMPLETED,
                scheduledDate: hoursAfter(plan.createdAt, 96),
                completedDate: hoursAfter(plan.createdAt, 100),
              },
            }
          : plan.path === "contracted"
            ? { create: { status: DeliveryStatus.PENDING, scheduledDate: hoursAfter(plan.createdAt, 120) } }
            : undefined,
    },
  };
}
