import "dotenv/config";
import {
  Role,
  LeadStatus,
  AssignmentType,
  ConsultationType,
  OpenPoolEventType,
  ContractStatus,
  DeliveryStatus,
} from "@prisma/client";
import { prisma } from "../src/lib/db";
import { hashPassword } from "../src/features/auth/session";
import { cleanupDemoVolume, seedDemoVolume } from "./seed-volume";

export const DEFAULT_SEED_PASSWORD = "leadflow2026!";

export const SEED_LEAD_IDS = [
  "LF-202609-000001",
  "LF-202609-000002",
  "LF-202609-000003",
  "LF-202609-000004",
  "LF-202609-000005",
  "LF-202609-000006",
];

export const SEED_USER_EMAILS = [
  "admin@leadflow.kr",
  "rep1@leadflow.kr",
  "rep2@leadflow.kr",
  "rep3@leadflow.kr",
  "rep4@leadflow.kr",
];

export async function main() {
  console.log("🌱 Starting LeadFlow CRM seed with deterministic Korean fixtures...");

  // 1. Clean up existing seed data deterministically
  await prisma.auditLog.deleteMany({
    where: {
      OR: [
        { leadId: { in: SEED_LEAD_IDS } },
        { actor: { email: { in: SEED_USER_EMAILS } } },
      ],
    },
  });

  await prisma.lead.deleteMany({
    where: { id: { in: SEED_LEAD_IDS } },
  });
  await cleanupDemoVolume(prisma);

  await prisma.importJob.deleteMany({
    where: { fileName: "202608_adspend_settlement.csv" },
  });

  await prisma.webhookReceipt.deleteMany({
    where: {
      externalId: {
        in: [
          "meta_webhook_seed_g80_001",
          "naver_webhook_seed_gn7_001",
        ],
      },
    },
  });

  await prisma.adSpend.deleteMany({
    where: {
      yearMonth: { in: ["2026-08", "2026-09"] },
      media: { in: ["네이버", "카카오", "메타", "틱톡"] },
    },
  });

  await prisma.systemSetting.deleteMany({
    where: {
      key: { in: ["open_pool_rules", "daily_pick_limit", "retention_policy"] },
    },
  });

  await prisma.user.deleteMany({
    where: { email: { in: SEED_USER_EMAILS } },
  });

  console.log("🧹 Previous seed data cleaned up.");

  // 2. Seed Users
  const defaultPasswordHash = await hashPassword(DEFAULT_SEED_PASSWORD);

  const admin = await prisma.user.create({
    data: {
      id: "usr_admin_seed_01",
      email: "admin@leadflow.kr",
      name: "김총괄",
      passwordHash: defaultPasswordHash,
      role: Role.ADMIN,
      isActive: true,
      isWorking: true,
    },
  });

  const rep1 = await prisma.user.create({
    data: {
      id: "usr_rep1_seed_01",
      email: "rep1@leadflow.kr",
      name: "이영업",
      passwordHash: defaultPasswordHash,
      role: Role.SALES_REP,
      isActive: true,
      isWorking: true,
    },
  });

  const rep2 = await prisma.user.create({
    data: {
      id: "usr_rep2_seed_02",
      email: "rep2@leadflow.kr",
      name: "박영업",
      passwordHash: defaultPasswordHash,
      role: Role.SALES_REP,
      isActive: true,
      isWorking: true,
    },
  });

  const rep3 = await prisma.user.create({
    data: {
      id: "usr_rep3_seed_03",
      email: "rep3@leadflow.kr",
      name: "정영업",
      passwordHash: defaultPasswordHash,
      role: Role.SALES_REP,
      isActive: true,
      isWorking: true,
    },
  });

  const rep4 = await prisma.user.create({
    data: {
      id: "usr_rep4_seed_04",
      email: "rep4@leadflow.kr",
      name: "최영업",
      passwordHash: defaultPasswordHash,
      role: Role.SALES_REP,
      isActive: true,
      isWorking: false, // 휴직 / 비근무 (자동 배정 제외 테스트용)
    },
  });

  console.log("👤 5 Users created (1 Admin, 3 Active Sales Reps, 1 Inactive/Not Working Rep).");

  // 3. Seed System Settings
  await prisma.systemSetting.createMany({
    data: [
      {
        id: "set_open_pool_rules",
        key: "open_pool_rules",
        value: {
          absenceThreshold: 3,
          inactivityTimeoutHours: 24,
          autoOpenEnabled: true,
        },
        description: "오픈DB 자동 전환 조건: 3차 부재 또는 배정 후 24시간 내 유효 접촉 부재",
      },
      {
        id: "set_daily_pick_limit",
        key: "daily_pick_limit",
        value: {
          defaultRepLimit: 5,
          adminUnlimited: true,
        },
        description: "영업사원 일일 오픈DB Pick 최대 한도",
      },
      {
        id: "set_retention_policy",
        key: "retention_policy",
        value: {
          leadRetentionDays: 365,
          auditRetentionDays: 730,
        },
        description: "개인정보 보호법 준수를 위한 데이터 보유 및 파기 정책",
      },
    ],
  });
  console.log("⚙️ System settings seeded.");

  // 4. Seed AdSpend for Paid Channels (Intentionally omitting '지인소개' and '유튜브오가닉' for no-ad-spend cases)
  await prisma.adSpend.createMany({
    data: [
      {
        id: "ad_nv_202608_01",
        yearMonth: "2026-08",
        media: "네이버",
        campaign: "2026-가을-그랜저특가",
        amount: 4500000,
        notes: "8월 네이버 SA/DA 광고 집행비",
      },
      {
        id: "ad_nv_202608_02",
        yearMonth: "2026-08",
        media: "네이버",
        campaign: "2026-카니발-비즈니스",
        amount: 3200000,
        notes: "8월 카니발 브랜드검색 광고비",
      },
      {
        id: "ad_kk_202608_01",
        yearMonth: "2026-08",
        media: "카카오",
        campaign: "2026-쏘렌토-패밀리특가",
        amount: 2800000,
        notes: "8월 카카오 모먼트 비즈보드 광고비",
      },
      {
        id: "ad_meta_202608_01",
        yearMonth: "2026-08",
        media: "메타",
        campaign: "2026-제네시스-프리미엄",
        amount: 3500000,
        notes: "8월 인스타그램 스폰서드 피드 광고비",
      },
      {
        id: "ad_nv_202609_01",
        yearMonth: "2026-09",
        media: "네이버",
        campaign: "2026-가을-그랜저특가",
        amount: 5000000,
        notes: "9월 네이버 통합검색 광고 집행비",
      },
      {
        id: "ad_kk_202609_01",
        yearMonth: "2026-09",
        media: "카카오",
        campaign: "2026-쏘렌토-패밀리특가",
        amount: 3000000,
        notes: "9월 카카오 비즈보드 광고 집행비",
      },
      {
        id: "ad_tiktok_202608_01",
        yearMonth: "2026-08",
        media: "틱톡",
        campaign: "2026-숏폼-신차",
        amount: 1800000,
        notes: "8월 틱톡 스파클 광고비",
      },
      {
        id: "ad_tiktok_202609_01",
        yearMonth: "2026-09",
        media: "틱톡",
        campaign: "2026-숏폼-신차",
        amount: 2200000,
        notes: "9월 틱톡 스파클 광고비",
      },
      {
        id: "ad_meta_202609_01",
        yearMonth: "2026-09",
        media: "메타",
        campaign: "2026-제네시스-프리미엄",
        amount: 3800000,
        notes: "9월 인스타그램 스폰서드 피드 광고비",
      },
    ],
  });
  console.log("📊 Ad spend seeded for paid channels (organic/referral channels left without ad spend).");

  // 5. Seed Lead 1: First assignment scenario
  const lead1 = await prisma.lead.create({
    data: {
      id: "LF-202609-000001",
      status: LeadStatus.IN_CONTACT,
      version: 1,
      assignedUserId: rep1.id,
      openPoolRound: 0,
      nextActionAt: new Date("2026-09-05T14:00:00Z"),
      createdAt: new Date("2026-09-01T09:00:00Z"),
      updatedAt: new Date("2026-09-01T09:25:00Z"),
      contact: {
        create: {
          name: "홍길동",
          encryptedPhone: "enc_v1:aes256gcm:hong_01012345678",
          phoneHash: "hash_sha256_01012345678",
          encryptedEmail: "enc_v1:aes256gcm:hong@example.com",
        },
      },
      vehicle: {
        create: {
          carModel: "그랜저 GN7 하이브리드",
          trim: "1.6T 익스클루시브",
          rentalType: "장기렌트",
          preferredTerm: 48,
        },
      },
      sources: {
        create: {
          media: "네이버",
          campaign: "2026-가을-그랜저특가",
          creative: "메인검색_배너A",
          externalId: "nv_lead_20260901_001",
          isFirstTouch: true,
          rawPayload: { utm_source: "naver", utm_medium: "cpc", form_id: "nv_form_01" },
        },
      },
      assignments: {
        create: {
          id: "asg_lead1_round1",
          assigneeId: rep1.id,
          type: AssignmentType.AUTO,
          round: 1,
          reason: "신규 리드 공정 분배 알고리즘에 따른 최초 자동 배정",
          occurredAt: new Date("2026-09-01T09:00:00Z"),
        },
      },
      consultationEvents: {
        create: [
          {
            id: "cst_lead1_01",
            userId: rep1.id,
            type: ConsultationType.CALL_ATTEMPT,
            memo: "최초 연락 시도 (통화 연결음 5회 후 미응답)",
            occurredAt: new Date("2026-09-01T09:05:00Z"),
          },
          {
            id: "cst_lead1_02",
            userId: rep1.id,
            type: ConsultationType.CALL_SUCCESS,
            memo: "고객 통화 연결 성공. 그랜저 GN7 화이트/브라운 시트 선호, 9월 5일 오후 상세 견적 상담 약속",
            channel: "전화",
            nextActionAt: new Date("2026-09-05T14:00:00Z"),
            occurredAt: new Date("2026-09-01T09:25:00Z"),
          },
        ],
      },
      auditLogs: {
        create: [
          {
            id: "aud_lead1_01",
            actorId: null,
            entityType: "Lead",
            entityId: "LF-202609-000001",
            action: "LEAD_CREATED",
            summary: "네이버 검색광고를 통해 신규 리드가 유입되었습니다.",
            createdAt: new Date("2026-09-01T09:00:00Z"),
          },
          {
            id: "aud_lead1_02",
            actorId: null,
            entityType: "Assignment",
            entityId: "asg_lead1_round1",
            action: "LEAD_AUTO_ASSIGNED",
            summary: "이영업 사원에게 최초 자동 배정되었습니다.",
            createdAt: new Date("2026-09-01T09:00:05Z"),
          },
        ],
      },
    },
  });
  console.log(`✅ Case 1: First assignment lead created (${lead1.id})`);

  // 6. Seed Lead 2: Two open-pool rounds scenario
  const lead2 = await prisma.lead.create({
    data: {
      id: "LF-202609-000002",
      status: LeadStatus.QUOTE_SENT,
      version: 3,
      assignedUserId: rep3.id,
      openPoolRound: 2,
      nextActionAt: new Date("2026-09-06T11:00:00Z"),
      createdAt: new Date("2026-08-15T10:00:00Z"),
      updatedAt: new Date("2026-08-18T10:30:00Z"),
      contact: {
        create: {
          name: "김철수",
          encryptedPhone: "enc_v1:aes256gcm:kim_01023456789",
          phoneHash: "hash_sha256_01023456789",
          encryptedEmail: "enc_v1:aes256gcm:kim_cs@example.com",
        },
      },
      vehicle: {
        create: {
          carModel: "쏘렌토 하이브리드",
          trim: "1.6T 4WD 시그니처 6인승",
          rentalType: "장기렌트",
          preferredTerm: 60,
        },
      },
      sources: {
        create: {
          media: "카카오",
          campaign: "2026-쏘렌토-패밀리특가",
          creative: "비즈보드_패밀리SUV",
          externalId: "kk_lead_20260815_002",
          isFirstTouch: true,
          rawPayload: { utm_source: "kakaotalk", utm_medium: "display" },
        },
      },
      assignments: {
        create: [
          {
            id: "asg_lead2_round1",
            assigneeId: rep1.id,
            previousAssigneeId: null,
            type: AssignmentType.AUTO,
            round: 1,
            reason: "신규 유입 1차 자동 배정",
            occurredAt: new Date("2026-08-15T10:00:00Z"),
          },
          {
            id: "asg_lead2_round2",
            assigneeId: rep2.id,
            previousAssigneeId: rep1.id,
            type: AssignmentType.OPEN_PICK,
            round: 2,
            reason: "1회차 오픈DB 선착순 Pick 배정",
            occurredAt: new Date("2026-08-16T11:15:00Z"),
          },
          {
            id: "asg_lead2_round3",
            assigneeId: rep3.id,
            previousAssigneeId: rep2.id,
            type: AssignmentType.OPEN_PICK,
            round: 3,
            reason: "2회차 오픈DB 선착순 Pick 배정",
            occurredAt: new Date("2026-08-17T13:40:00Z"),
          },
        ],
      },
      openPoolEvents: {
        create: [
          {
            id: "ope_lead2_01",
            type: OpenPoolEventType.AUTO_OPEN,
            round: 1,
            reason: "3차 부재로 인한 1회차 오픈DB 자동 전환",
            occurredAt: new Date("2026-08-16T10:01:00Z"),
          },
          {
            id: "ope_lead2_02",
            type: OpenPoolEventType.PICK,
            round: 1,
            userId: rep2.id,
            reason: "영업사원 1차 오픈DB Pick",
            occurredAt: new Date("2026-08-16T11:15:00Z"),
          },
          {
            id: "ope_lead2_03",
            type: OpenPoolEventType.REOPEN,
            round: 2,
            reason: "배정 후 24시간 내 유효접촉 부재로 2회차 오픈DB 자동 재전환",
            occurredAt: new Date("2026-08-17T12:00:00Z"),
          },
          {
            id: "ope_lead2_04",
            type: OpenPoolEventType.PICK,
            round: 2,
            userId: rep3.id,
            reason: "영업사원 2차 오픈DB Pick",
            occurredAt: new Date("2026-08-17T13:40:00Z"),
          },
        ],
      },
      consultationEvents: {
        create: [
          // Round 1 under rep1 (3 absences leading to auto open)
          {
            id: "cst_lead2_01",
            userId: rep1.id,
            type: ConsultationType.ABSENCE_1,
            memo: "1차 통화 부재",
            occurredAt: new Date("2026-08-15T10:30:00Z"),
          },
          {
            id: "cst_lead2_02",
            userId: rep1.id,
            type: ConsultationType.ABSENCE_2,
            memo: "2차 통화 부재 (상담 안내 문자 발송)",
            occurredAt: new Date("2026-08-15T15:00:00Z"),
          },
          {
            id: "cst_lead2_03",
            userId: rep1.id,
            type: ConsultationType.ABSENCE_3,
            memo: "3차 통화 부재 (오픈DB 전환 요건 충족)",
            occurredAt: new Date("2026-08-16T10:00:00Z"),
          },
          // Round 2 under rep2 (attempt but no valid contact within 24h)
          {
            id: "cst_lead2_04",
            userId: rep2.id,
            type: ConsultationType.CALL_ATTEMPT,
            memo: "1차 오픈DB Pick 후 즉시 통화 시도 중 통화중 신호",
            occurredAt: new Date("2026-08-16T11:30:00Z"),
          },
          {
            id: "cst_lead2_05",
            userId: rep2.id,
            type: ConsultationType.MEMO,
            memo: "24시간 내 유효 통화 미성사 (재오픈 대상)",
            occurredAt: new Date("2026-08-17T11:30:00Z"),
          },
          // Round 3 under rep3 (success!)
          {
            id: "cst_lead2_06",
            userId: rep3.id,
            type: ConsultationType.CALL_SUCCESS,
            memo: "2차 오픈DB Pick 후 통화 성공! 교대근무로 오후 통화 희망. 쏘렌토 HEV 6인승 즉시출고 차량 조회 요청",
            channel: "전화",
            occurredAt: new Date("2026-08-17T14:10:00Z"),
          },
          {
            id: "cst_lead2_07",
            userId: rep3.id,
            type: ConsultationType.QUOTE_SENT,
            memo: "선납금 30% 조건과 보증금 30% 비교 견적서 카카오톡 발송",
            channel: "카카오톡",
            nextActionAt: new Date("2026-09-06T11:00:00Z"),
            occurredAt: new Date("2026-08-18T10:30:00Z"),
          },
        ],
      },
      auditLogs: {
        create: [
          {
            id: "aud_lead2_01",
            actorId: null,
            entityType: "Lead",
            entityId: "LF-202609-000002",
            action: "OPEN_POOL_TRANSITION_R1",
            summary: "3차 부재로 인해 1회차 오픈DB로 자동 전환되었습니다.",
            createdAt: new Date("2026-08-16T10:01:00Z"),
          },
          {
            id: "aud_lead2_02",
            actorId: rep2.id,
            entityType: "Lead",
            entityId: "LF-202609-000002",
            action: "OPEN_POOL_PICK_R1",
            summary: "박영업 사원이 1회차 오픈DB를 Pick 배정받았습니다.",
            createdAt: new Date("2026-08-16T11:15:00Z"),
          },
          {
            id: "aud_lead2_03",
            actorId: null,
            entityType: "Lead",
            entityId: "LF-202609-000002",
            action: "OPEN_POOL_TRANSITION_R2",
            summary: "24시간 미접촉으로 인해 2회차 오픈DB로 재전환되었습니다.",
            createdAt: new Date("2026-08-17T12:00:00Z"),
          },
          {
            id: "aud_lead2_04",
            actorId: rep3.id,
            entityType: "Lead",
            entityId: "LF-202609-000002",
            action: "OPEN_POOL_PICK_R2",
            summary: "정영업 사원이 2회차 오픈DB를 Pick 배정받았습니다.",
            createdAt: new Date("2026-08-17T13:40:00Z"),
          },
        ],
      },
    },
  });
  console.log(`✅ Case 2: Two open-pool rounds lead created (${lead2.id})`);

  // 7. Seed Lead 3: Completed contract scenario
  const lead3 = await prisma.lead.create({
    data: {
      id: "LF-202609-000003",
      status: LeadStatus.DELIVERED,
      version: 2,
      assignedUserId: rep1.id,
      openPoolRound: 0,
      createdAt: new Date("2026-08-20T11:00:00Z"),
      updatedAt: new Date("2026-08-30T14:20:00Z"),
      contact: {
        create: {
          name: "이영희",
          encryptedPhone: "enc_v1:aes256gcm:lee_01034567890",
          phoneHash: "hash_sha256_01034567890",
          encryptedEmail: "enc_v1:aes256gcm:yh_lee@company.co.kr",
        },
      },
      vehicle: {
        create: {
          carModel: "제네시스 G80",
          trim: "2.5T 가솔린 AWD SDS2",
          rentalType: "장기렌트",
          preferredTerm: 48,
        },
      },
      sources: {
        create: {
          media: "메타",
          campaign: "2026-제네시스-프리미엄",
          creative: "인스타스폰서드_영상01",
          externalId: "meta_lead_20260820_003",
          isFirstTouch: true,
          rawPayload: { platform: "ig", ad_id: "meta_feed_g80" },
        },
      },
      assignments: {
        create: {
          id: "asg_lead3_round1",
          assigneeId: rep1.id,
          type: AssignmentType.AUTO,
          round: 1,
          reason: "메타 광고 유입 자동 배정",
          occurredAt: new Date("2026-08-20T11:00:00Z"),
        },
      },
      consultationEvents: {
        create: [
          {
            id: "cst_lead3_01",
            userId: rep1.id,
            type: ConsultationType.CALL_SUCCESS,
            memo: "법인 임원 차량 렌트 문의, 부가세 환급 및 비용처리 요건 상담",
            channel: "전화",
            occurredAt: new Date("2026-08-20T11:15:00Z"),
          },
          {
            id: "cst_lead3_02",
            userId: rep1.id,
            type: ConsultationType.QUOTE_SENT,
            memo: "법인 특판 할인 적용 공식 견적서 이메일 및 카카오톡 발송",
            channel: "이메일",
            occurredAt: new Date("2026-08-21T09:30:00Z"),
          },
          {
            id: "cst_lead3_03",
            userId: rep1.id,
            type: ConsultationType.IN_CONSULTATION,
            memo: "재무제표 및 사업자등록증 접수 후 금융사 렌트 승인 완료",
            occurredAt: new Date("2026-08-23T14:00:00Z"),
          },
        ],
      },
      contracts: {
        create: {
          id: "ctr_completed_seed_001",
          contractOwnerId: rep1.id,
          status: ContractStatus.COMPLETED,
          version: 1,
          contractAmount: 68500000, // 6,850만원
          revenue: 4500000, // 450만원
          contributionMargin: 2300000, // 230만원
          contractDate: new Date("2026-08-25T15:00:00Z"),
          delivery: {
            create: {
              id: "dlv_completed_seed_001",
              status: DeliveryStatus.COMPLETED,
              scheduledDate: new Date("2026-08-30T10:00:00Z"),
              completedDate: new Date("2026-08-30T14:20:00Z"),
            },
          },
        },
      },
      auditLogs: {
        create: [
          {
            id: "aud_lead3_01",
            actorId: rep1.id,
            entityType: "Contract",
            entityId: "ctr_completed_seed_001",
            action: "CONTRACT_COMPLETED",
            summary: "제네시스 G80 장기렌트 계약 체결 완료 (계약금액: 6,850만원, 기여이익: 230만원)",
            createdAt: new Date("2026-08-25T15:00:00Z"),
          },
          {
            id: "aud_lead3_02",
            actorId: rep1.id,
            entityType: "Delivery",
            entityId: "dlv_completed_seed_001",
            action: "DELIVERY_COMPLETED",
            summary: "고객사 지정 장소로 신차 탁송 및 출고 인도 완료",
            createdAt: new Date("2026-08-30T14:20:00Z"),
          },
        ],
      },
    },
  });
  console.log(`✅ Case 3: Completed contract lead created (${lead3.id})`);

  // 8. Seed Lead 4: Cancelled contract scenario
  const lead4 = await prisma.lead.create({
    data: {
      id: "LF-202609-000004",
      status: LeadStatus.CANCELLED,
      version: 2,
      assignedUserId: rep2.id,
      openPoolRound: 0,
      createdAt: new Date("2026-08-22T13:00:00Z"),
      updatedAt: new Date("2026-08-29T11:00:00Z"),
      contact: {
        create: {
          name: "박민수",
          encryptedPhone: "enc_v1:aes256gcm:park_01045678901",
          phoneHash: "hash_sha256_01045678901",
        },
      },
      vehicle: {
        create: {
          carModel: "카니발 하이리무진",
          trim: "3.5 가솔린 7인승 시그니처",
          rentalType: "운용리스",
          preferredTerm: 60,
        },
      },
      sources: {
        create: {
          media: "네이버",
          campaign: "2026-카니발-비즈니스",
          creative: "파워링크_확장소재C",
          externalId: "nv_lead_20260822_004",
          isFirstTouch: true,
          rawPayload: { utm_source: "naver", utm_campaign: "carnival" },
        },
      },
      assignments: {
        create: {
          id: "asg_lead4_round1",
          assigneeId: rep2.id,
          type: AssignmentType.AUTO,
          round: 1,
          reason: "네이버 카니발 캠페인 자동 배정",
          occurredAt: new Date("2026-08-22T13:00:00Z"),
        },
      },
      consultationEvents: {
        create: [
          {
            id: "cst_lead4_01",
            userId: rep2.id,
            type: ConsultationType.CALL_SUCCESS,
            memo: "개인사업자 업무용 카니발 하이리무진 리스 문의",
            occurredAt: new Date("2026-08-22T13:20:00Z"),
          },
          {
            id: "cst_lead4_02",
            userId: rep2.id,
            type: ConsultationType.QUOTE_SENT,
            memo: "운용리스 조건 견적서 발송 및 계약 서류 요청",
            occurredAt: new Date("2026-08-23T10:00:00Z"),
          },
        ],
      },
      contracts: {
        create: {
          id: "ctr_cancelled_seed_002",
          contractOwnerId: rep2.id,
          status: ContractStatus.CANCELLED,
          version: 1,
          contractAmount: 76000000, // 7,600만원
          revenue: 0,
          contributionMargin: 0,
          contractDate: new Date("2026-08-26T16:00:00Z"),
          cancelledAt: new Date("2026-08-29T11:00:00Z"),
          cancelReason: "고객사 대표자 신용 심사 한도 부결 및 타사 무보증 렌트 승인으로 인한 계약 취소",
        },
      },
      auditLogs: {
        create: [
          {
            id: "aud_lead4_01",
            actorId: rep2.id,
            entityType: "Contract",
            entityId: "ctr_cancelled_seed_002",
            action: "CONTRACT_CANCELLED",
            summary: "계약 취소 처리: 고객사 대표자 신용 심사 한도 부결 및 타사 계약 체결",
            createdAt: new Date("2026-08-29T11:00:00Z"),
          },
        ],
      },
    },
  });
  console.log(`✅ Case 4: Cancelled contract lead created (${lead4.id})`);

  // 9. Seed Lead 5: No-ad-spend case (Completed contract via organic referral, AdSpend has NO entry for '지인소개')
  const lead5 = await prisma.lead.create({
    data: {
      id: "LF-202609-000005",
      status: LeadStatus.CONTRACTED,
      version: 2,
      assignedUserId: rep1.id,
      openPoolRound: 0,
      createdAt: new Date("2026-08-28T14:00:00Z"),
      updatedAt: new Date("2026-09-02T14:00:00Z"),
      contact: {
        create: {
          name: "정다은",
          encryptedPhone: "enc_v1:aes256gcm:jung_01056789012",
          phoneHash: "hash_sha256_01056789012",
        },
      },
      vehicle: {
        create: {
          carModel: "아반떼 하이브리드",
          trim: "인스퍼레이션",
          rentalType: "장기렌트",
          preferredTerm: 36,
        },
      },
      sources: {
        create: {
          media: "지인소개", // Organic / Referral: NO AdSpend row exists
          campaign: "기존고객소개",
          creative: "구두추천",
          externalId: "ref_20260828_005",
          isFirstTouch: true,
          rawPayload: { referrer_name: "이영희", referrer_lead_id: "LF-202609-000003" },
        },
      },
      assignments: {
        create: {
          id: "asg_lead5_round1",
          assigneeId: rep1.id,
          type: AssignmentType.AUTO,
          round: 1,
          reason: "지인 소개 리드 자동 배정",
          occurredAt: new Date("2026-08-28T14:00:00Z"),
        },
      },
      consultationEvents: {
        create: [
          {
            id: "cst_lead5_01",
            userId: rep1.id,
            type: ConsultationType.CALL_SUCCESS,
            memo: "기존 고객(이영희 님) 소개 유입. 출퇴근용 아반떼 하이브리드 즉시출고 가능 물량 문의",
            occurredAt: new Date("2026-08-28T14:30:00Z"),
          },
          {
            id: "cst_lead5_02",
            userId: rep1.id,
            type: ConsultationType.QUOTE_SENT,
            memo: "아반떼 하이브리드 36개월 무보증 특판 견적서 전달",
            occurredAt: new Date("2026-08-29T10:00:00Z"),
          },
        ],
      },
      contracts: {
        create: {
          id: "ctr_completed_seed_003",
          contractOwnerId: rep1.id,
          status: ContractStatus.COMPLETED,
          version: 1,
          contractAmount: 29500000, // 2,950만원
          revenue: 1900000, // 190만원
          contributionMargin: 950000, // 95만원
          contractDate: new Date("2026-09-02T14:00:00Z"),
          delivery: {
            create: {
              id: "dlv_pending_seed_002",
              status: DeliveryStatus.PENDING,
              scheduledDate: new Date("2026-09-18T10:00:00Z"),
            },
          },
        },
      },
      auditLogs: {
        create: [
          {
            id: "aud_lead5_01",
            actorId: rep1.id,
            entityType: "Contract",
            entityId: "ctr_completed_seed_003",
            action: "CONTRACT_COMPLETED",
            summary: "지인소개 오가닉 리드 계약 완료 (광고비 지출 0원, 마진 95만원)",
            createdAt: new Date("2026-09-02T14:00:00Z"),
          },
        ],
      },
    },
  });
  console.log(`✅ Case 5A: No-ad-spend completed contract lead created (${lead5.id})`);

  // 10. Seed Lead 6: No-ad-spend case (Active consultation via unpaid YouTube organic channel)
  const lead6 = await prisma.lead.create({
    data: {
      id: "LF-202609-000006",
      status: LeadStatus.QUOTE_SENT,
      version: 1,
      assignedUserId: rep3.id,
      openPoolRound: 0,
      nextActionAt: new Date("2026-09-07T15:00:00Z"),
      createdAt: new Date("2026-09-02T15:00:00Z"),
      updatedAt: new Date("2026-09-03T11:00:00Z"),
      contact: {
        create: {
          name: "최준호",
          encryptedPhone: "enc_v1:aes256gcm:choi_01067890123",
          phoneHash: "hash_sha256_01067890123",
        },
      },
      vehicle: {
        create: {
          carModel: "스포티지 하이브리드",
          trim: "1.6T 2WD 노블레스",
          rentalType: "장기렌트",
          preferredTerm: 48,
        },
      },
      sources: {
        create: {
          media: "유튜브오가닉", // Unpaid media: NO AdSpend row exists
          campaign: "2026-신차시승리뷰",
          creative: "영상본문_고정댓글링크",
          externalId: "yt_org_20260902_006",
          isFirstTouch: true,
          rawPayload: { channel: "youtube", video_id: "sportage_hybrid_review_2026" },
        },
      },
      assignments: {
        create: {
          id: "asg_lead6_round1",
          assigneeId: rep3.id,
          type: AssignmentType.AUTO,
          round: 1,
          reason: "유튜브 오가닉 유입 자동 배정",
          occurredAt: new Date("2026-09-02T15:00:00Z"),
        },
      },
      consultationEvents: {
        create: [
          {
            id: "cst_lead6_01",
            userId: rep3.id,
            type: ConsultationType.CALL_SUCCESS,
            memo: "유튜브 시승 리뷰 영상 보고 문의. 노블레스 트림 드라이브와이즈 옵션 재고 및 견적 문의",
            occurredAt: new Date("2026-09-02T15:30:00Z"),
          },
          {
            id: "cst_lead6_02",
            userId: rep3.id,
            type: ConsultationType.QUOTE_SENT,
            memo: "월 40만원 중반대 48개월 견적 카카오톡 발송",
            occurredAt: new Date("2026-09-03T11:00:00Z"),
          },
        ],
      },
      auditLogs: {
        create: [
          {
            id: "aud_lead6_01",
            actorId: null,
            entityType: "Lead",
            entityId: "LF-202609-000006",
            action: "LEAD_CREATED",
            summary: "유튜브 오가닉 채널을 통해 신규 리드가 유입되었습니다.",
            createdAt: new Date("2026-09-02T15:00:00Z"),
          },
        ],
      },
    },
  });
  console.log(`✅ Case 5B: No-ad-spend active lead created (${lead6.id})`);

  const demoCount = await seedDemoVolume(prisma, [rep1, rep2, rep3]);
  console.log(`📦 Demo volume seeded (${demoCount} synthetic leads).`);

  // 11. Seed Webhook Receipts and Import Jobs for completeness
  await prisma.webhookReceipt.createMany({
    data: [
      {
        id: "rcp_meta_g80_01",
        provider: "META",
        externalId: "meta_webhook_seed_g80_001",
        status: "PROCESSED",
        payload: {
          leadId: lead3.id,
          campaign: "2026-제네시스-프리미엄",
          leadName: "이영희",
        },
        leadId: lead3.id,
      },
      {
        id: "rcp_naver_gn7_01",
        provider: "NAVER",
        externalId: "naver_webhook_seed_gn7_001",
        status: "PROCESSED",
        payload: {
          leadId: lead1.id,
          campaign: "2026-가을-그랜저특가",
          leadName: "홍길동",
        },
        leadId: lead1.id,
      },
    ],
  });

  await prisma.importJob.create({
    data: {
      id: "job_seed_adspend_202608",
      fileName: "202608_adspend_settlement.csv",
      status: "COMPLETED",
      mapping: {
        yearMonth: "집행월",
        media: "광고매체",
        campaign: "캠페인명",
        amount: "집행금액",
      },
      result: {
        totalRows: 4,
        successRows: 4,
        errorRows: 0,
      },
      actorId: admin.id,
    },
  });

  console.log("📥 Webhook receipts and import jobs seeded.");
  console.log("🎉 Seed completed successfully!");
}

if (process.env.NODE_ENV !== "test") {
  main()
    .catch((e) => {
      console.error("❌ Seed failed:", e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
