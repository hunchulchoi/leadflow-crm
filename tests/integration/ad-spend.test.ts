import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { deleteAdSpend, saveAdSpend } from "@/features/analytics/save-ad-spend";
const p=`ad_spend_${Date.now()}`, actor={id:`${p}_admin`,role:Role.ADMIN};
describe("ad spend",()=>{
  afterAll(async()=>{
    await prisma.auditLog.deleteMany({where:{actorId:actor.id}});
    await prisma.adSpend.deleteMany({where:{media:p}});
    await prisma.user.deleteMany({where:{id:actor.id}});
    await prisma.$disconnect();
  });
  it("upserts a monthly campaign spend and audits the change",async()=>{
    await prisma.user.create({data:{id:actor.id,email:`${p}@example.test`,name:"관리자",passwordHash:"x",role:Role.ADMIN}});
    await saveAdSpend({yearMonth:"2026-09",media:p,campaign:"검색",amount:1000},actor);
    const saved=await saveAdSpend({yearMonth:"2026-09",media:p,campaign:"검색",amount:2000},actor);
    expect(saved.amount).toBe(2000);
    expect(await prisma.adSpend.count({where:{media:p}})).toBe(1);
    expect(await prisma.auditLog.count({where:{actorId:actor.id,entityType:"AdSpend"}})).toBe(2);
  });
  it("deletes ad spend and records audit log", async () => {
    const created = await saveAdSpend({yearMonth:"2026-10",media:p,campaign:"삭제테스트",amount:50000},actor);
    expect(await prisma.adSpend.count({where:{id:created.id}})).toBe(1);
    await deleteAdSpend(created.id, actor);
    expect(await prisma.adSpend.findUnique({where:{id:created.id}})).toBeNull();
    const deleteAudit = await prisma.auditLog.findFirst({where:{actorId:actor.id,entityType:"AdSpend",action:"DELETE",entityId:created.id}});
    expect(deleteAudit).not.toBeNull();
  });
});
