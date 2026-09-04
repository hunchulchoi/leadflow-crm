import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/db";
import {
  Role,
  LeadStatus,
  AssignmentType,
  ConsultationType,
  OpenPoolEventType,
  ContractStatus,
  DeliveryStatus,
} from "@prisma/client";

describe("Database Schema and Immutable Lifecycle History", () => {
  const testPrefix = `test_${Date.now()}`;

  afterAll(async () => {
    // Clean up test-created data
    try {
      await prisma.assignment.deleteMany({
        where: { lead: { id: { startsWith: testPrefix } } },
      });
      await prisma.consultationEvent.deleteMany({
        where: { lead: { id: { startsWith: testPrefix } } },
      });
      await prisma.openPoolEvent.deleteMany({
        where: { lead: { id: { startsWith: testPrefix } } },
      });
      await prisma.delivery.deleteMany({
        where: { contract: { lead: { id: { startsWith: testPrefix } } } },
      });
      await prisma.contract.deleteMany({
        where: { lead: { id: { startsWith: testPrefix } } },
      });
      await prisma.auditLog.deleteMany({
        where: { leadId: { startsWith: testPrefix } },
      });
      await prisma.leadContact.deleteMany({
        where: { leadId: { startsWith: testPrefix } },
      });
      await prisma.leadVehicle.deleteMany({
        where: { leadId: { startsWith: testPrefix } },
      });
      await prisma.leadSource.deleteMany({
        where: { leadId: { startsWith: testPrefix } },
      });
      await prisma.lead.deleteMany({
        where: { id: { startsWith: testPrefix } },
      });
      await prisma.user.deleteMany({
        where: { email: { contains: testPrefix } },
      });
      await prisma.webhookReceipt.deleteMany({
        where: { externalId: { startsWith: testPrefix } },
      });
      await prisma.adSpend.deleteMany({
        where: { notes: { contains: testPrefix } },
      });
      await prisma.systemSetting.deleteMany({
        where: { key: { startsWith: testPrefix } },
      });
      await prisma.importJob.deleteMany({
        where: { fileName: { startsWith: testPrefix } },
      });
      await prisma.$disconnect();
    } catch {
      // Ignored during cleanup
    }
  });

  it("Task 2 Step 1: creates one lead with two assignments and asserts both historical assignments remain queryable", async () => {
    // 1. Create two sales rep users
    const rep1 = await prisma.user.create({
      data: {
        email: `${testPrefix}_rep1@leadflow.kr`,
        name: "김영업",
        passwordHash: "$argon2id$v=19$m=65536,t=3,p=4$dummyhash1",
        role: Role.SALES_REP,
        isActive: true,
        isWorking: true,
      },
    });

    const rep2 = await prisma.user.create({
      data: {
        email: `${testPrefix}_rep2@leadflow.kr`,
        name: "이영업",
        passwordHash: "$argon2id$v=19$m=65536,t=3,p=4$dummyhash2",
        role: Role.SALES_REP,
        isActive: true,
        isWorking: true,
      },
    });

    const leadId = `${testPrefix}_LF-202609-000001`;

    // 2. Create the lead initially assigned to rep1
    const lead = await prisma.lead.create({
      data: {
        id: leadId,
        status: LeadStatus.ASSIGNED,
        version: 1,
        assignedUserId: rep1.id,
        contact: {
          create: {
            name: "홍길동",
            encryptedPhone: "enc_gcm_ciphertext_sample_1",
            phoneHash: `phone_hash_${testPrefix}_01`,
          },
        },
        vehicle: {
          create: {
            carModel: "그랜저 GN7",
            trim: "하이브리드 캘리그래피",
            rentalType: "장기렌트",
            preferredTerm: 48,
          },
        },
        sources: {
          create: {
            media: "네이버",
            campaign: "2026-가을-그랜저특가",
            creative: "배너A",
            externalId: `ext_${testPrefix}_01`,
            isFirstTouch: true,
          },
        },
      },
    });

    expect(lead.id).toBe(leadId);
    expect(lead.assignedUserId).toBe(rep1.id);
    expect(lead.version).toBe(1);

    // 3. First assignment record: automatic assignment to rep1
    const firstAssignment = await prisma.assignment.create({
      data: {
        leadId: lead.id,
        assigneeId: rep1.id,
        type: AssignmentType.AUTO,
        round: 1,
        reason: "신규 리드 자동 배정",
      },
    });

    expect(firstAssignment.id).toBeDefined();
    expect(firstAssignment.assigneeId).toBe(rep1.id);
    expect(firstAssignment.previousAssigneeId).toBeNull();

    // 4. Update lead's current assignee to rep2 (reassignment) and bump optimistic version
    const updatedLead = await prisma.lead.update({
      where: { id: lead.id },
      data: {
        assignedUserId: rep2.id,
        version: { increment: 1 },
      },
    });

    expect(updatedLead.assignedUserId).toBe(rep2.id);
    expect(updatedLead.version).toBe(2);

    // 5. Second assignment record: manual reassignment to rep2 with previousAssigneeId and reason
    const secondAssignment = await prisma.assignment.create({
      data: {
        leadId: lead.id,
        assigneeId: rep2.id,
        previousAssigneeId: rep1.id,
        type: AssignmentType.MANUAL,
        round: 2,
        reason: "고객 요청에 따른 담당자 재배정",
      },
    });

    expect(secondAssignment.id).toBeDefined();
    expect(secondAssignment.assigneeId).toBe(rep2.id);
    expect(secondAssignment.previousAssigneeId).toBe(rep1.id);

    // 6. Assert BOTH historical assignments remain queryable and ordered
    const historicalAssignments = await prisma.assignment.findMany({
      where: { leadId: lead.id },
      orderBy: { round: "asc" },
      include: {
        assignee: true,
        previousAssignee: true,
      },
    });

    expect(historicalAssignments).toHaveLength(2);

    // First assignment verification
    expect(historicalAssignments[0].id).toBe(firstAssignment.id);
    expect(historicalAssignments[0].assigneeId).toBe(rep1.id);
    expect(historicalAssignments[0].assignee.name).toBe("김영업");
    expect(historicalAssignments[0].previousAssigneeId).toBeNull();
    expect(historicalAssignments[0].type).toBe(AssignmentType.AUTO);
    expect(historicalAssignments[0].round).toBe(1);

    // Second assignment verification
    expect(historicalAssignments[1].id).toBe(secondAssignment.id);
    expect(historicalAssignments[1].assigneeId).toBe(rep2.id);
    expect(historicalAssignments[1].assignee.name).toBe("이영업");
    expect(historicalAssignments[1].previousAssigneeId).toBe(rep1.id);
    expect(historicalAssignments[1].previousAssignee?.name).toBe("김영업");
    expect(historicalAssignments[1].type).toBe(AssignmentType.MANUAL);
    expect(historicalAssignments[1].reason).toBe("고객 요청에 따른 담당자 재배정");
    expect(historicalAssignments[1].round).toBe(2);

    // Verify current lead state reflects the latest assignment
    const currentLead = await prisma.lead.findUniqueOrThrow({
      where: { id: lead.id },
      include: {
        assignedUser: true,
        assignments: { orderBy: { round: "asc" } },
        contact: true,
        vehicle: true,
        sources: true,
      },
    });

    expect(currentLead.assignedUserId).toBe(rep2.id);
    expect(currentLead.assignedUser?.name).toBe("이영업");
    expect(currentLead.assignments).toHaveLength(2);
    expect(currentLead.contact?.name).toBe("홍길동");
    expect(currentLead.vehicle?.carModel).toBe("그랜저 GN7");
    expect(currentLead.sources[0].media).toBe("네이버");
  });

  it("preserves append-only consultation events, open pool rounds, and contract lifecycle with integer KRW", async () => {
    // Create admin user and sales rep
    const admin = await prisma.user.create({
      data: {
        email: `${testPrefix}_admin@leadflow.kr`,
        name: "관리자",
        passwordHash: "$argon2id$v=19$m=65536,t=3,p=4$dummyadmin",
        role: Role.ADMIN,
      },
    });

    const rep = await prisma.user.create({
      data: {
        email: `${testPrefix}_rep3@leadflow.kr`,
        name: "박영업",
        passwordHash: "$argon2id$v=19$m=65536,t=3,p=4$dummyhash3",
        role: Role.SALES_REP,
      },
    });

    const leadId = `${testPrefix}_LF-202609-000002`;
    const lead = await prisma.lead.create({
      data: {
        id: leadId,
        status: LeadStatus.OPEN_POOL,
        assignedUserId: null,
        openPoolRound: 1,
      },
    });

    // Append consultation events
    const call1 = await prisma.consultationEvent.create({
      data: {
        leadId: lead.id,
        userId: rep.id,
        type: ConsultationType.ABSENCE_1,
        memo: "1차 부재중",
      },
    });

    const call2 = await prisma.consultationEvent.create({
      data: {
        leadId: lead.id,
        userId: rep.id,
        type: ConsultationType.ABSENCE_2,
        memo: "2차 부재중",
      },
    });

    const call3 = await prisma.consultationEvent.create({
      data: {
        leadId: lead.id,
        userId: rep.id,
        type: ConsultationType.ABSENCE_3,
        memo: "3차 부재로 오픈DB 전환 대상",
      },
    });

    const consultationHistory = await prisma.consultationEvent.findMany({
      where: { leadId: lead.id },
      orderBy: { createdAt: "asc" },
    });
    expect(consultationHistory).toHaveLength(3);
    expect(consultationHistory[0].type).toBe(ConsultationType.ABSENCE_1);
    expect(consultationHistory[1].type).toBe(ConsultationType.ABSENCE_2);
    expect(consultationHistory[2].type).toBe(ConsultationType.ABSENCE_3);

    // Open pool transition & pick events
    const openEvent = await prisma.openPoolEvent.create({
      data: {
        leadId: lead.id,
        type: OpenPoolEventType.AUTO_OPEN,
        round: 1,
        reason: "3차 부재 자동 오픈",
      },
    });

    const pickEvent = await prisma.openPoolEvent.create({
      data: {
        leadId: lead.id,
        type: OpenPoolEventType.PICK,
        round: 1,
        userId: rep.id,
        reason: "영업사원 선착순 Pick",
      },
    });

    const openPoolHistory = await prisma.openPoolEvent.findMany({
      where: { leadId: lead.id },
      orderBy: { createdAt: "asc" },
    });
    expect(openPoolHistory).toHaveLength(2);
    expect(openPoolHistory[0].type).toBe(OpenPoolEventType.AUTO_OPEN);
    expect(openPoolHistory[1].type).toBe(OpenPoolEventType.PICK);
    expect(openPoolHistory[1].userId).toBe(rep.id);

    // Contract and Delivery with integer KRW
    const contractAmount = 48500000; // 48,500,000 KRW
    const revenue = 3200000; // 3,200,000 KRW
    const contributionMargin = 1600000; // 1,600,000 KRW

    const contract = await prisma.contract.create({
      data: {
        leadId: lead.id,
        contractOwnerId: rep.id,
        status: ContractStatus.COMPLETED,
        contractAmount,
        revenue,
        contributionMargin,
        contractDate: new Date("2026-09-04T12:00:00Z"),
        delivery: {
          create: {
            status: DeliveryStatus.PENDING,
            scheduledDate: new Date("2026-09-20T10:00:00Z"),
          },
        },
      },
      include: {
        delivery: true,
      },
    });

    expect(contract.contractAmount).toBe(contractAmount);
    expect(Number.isInteger(contract.contractAmount)).toBe(true);
    expect(contract.revenue).toBe(revenue);
    expect(contract.contributionMargin).toBe(contributionMargin);
    expect(contract.delivery?.status).toBe(DeliveryStatus.PENDING);

    // Cancelled contract test
    const cancelledContract = await prisma.contract.create({
      data: {
        leadId: lead.id,
        contractOwnerId: rep.id,
        status: ContractStatus.CANCELLED,
        contractAmount: 50000000,
        revenue: 0,
        contributionMargin: 0,
        cancelledAt: new Date("2026-09-05T09:00:00Z"),
        cancelReason: "고객 단순 변심 및 타사 조건 선택",
      },
    });

    expect(cancelledContract.status).toBe(ContractStatus.CANCELLED);
    expect(cancelledContract.cancelReason).toBe("고객 단순 변심 및 타사 조건 선택");
  });

  it("enforces webhook idempotency and unique constraints", async () => {
    const provider = "META";
    const externalId = `${testPrefix}_meta_ext_12345`;

    // First receipt
    const firstReceipt = await prisma.webhookReceipt.create({
      data: {
        provider,
        externalId,
        status: "PROCESSED",
        payload: { leadName: "테스트고객", phone: "010-1234-5678" },
      },
    });
    expect(firstReceipt.id).toBeDefined();

    // Duplicate webhook receipt must fail unique constraint on [provider, externalId]
    await expect(
      prisma.webhookReceipt.create({
        data: {
          provider,
          externalId,
          status: "DUPLICATE",
          payload: { leadName: "테스트고객", phone: "010-1234-5678" },
        },
      })
    ).rejects.toThrow();

    // Ad spend uniqueness on [yearMonth, media, campaign]
    await prisma.adSpend.create({
      data: {
        yearMonth: "2026-09",
        media: `${testPrefix}_네이버`,
        campaign: "브랜드검색",
        amount: 5000000,
        notes: testPrefix,
      },
    });

    await expect(
      prisma.adSpend.create({
        data: {
          yearMonth: "2026-09",
          media: `${testPrefix}_네이버`,
          campaign: "브랜드검색",
          amount: 6000000,
          notes: testPrefix,
        },
      })
    ).rejects.toThrow();
  });
});
