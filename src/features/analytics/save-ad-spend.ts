import type { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { appendAudit } from "@/lib/audit";
export async function saveAdSpend(input:{yearMonth:string;media:string;campaign:string;amount:number;notes?:string},{id,role}:{id:string;role:Role}){if(role!=="ADMIN")throw new Error("관리자만 광고비를 관리할 수 있습니다.");if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(input.yearMonth)||!input.media.trim()||!input.campaign.trim()||!Number.isInteger(input.amount)||input.amount<0)throw new Error("광고비 입력값을 확인해 주세요.");return prisma.$transaction(async tx=>{const before=await tx.adSpend.findUnique({where:{yearMonth_media_campaign:{yearMonth:input.yearMonth,media:input.media.trim(),campaign:input.campaign.trim()}},select:{amount:true,notes:true}});const saved=await tx.adSpend.upsert({where:{yearMonth_media_campaign:{yearMonth:input.yearMonth,media:input.media.trim(),campaign:input.campaign.trim()}},create:{...input,media:input.media.trim(),campaign:input.campaign.trim(),createdById:id,updatedById:id},update:{amount:input.amount,notes:input.notes,updatedById:id}});await appendAudit(tx,{actorId:id,entityType:"AdSpend",entityId:saved.id,action:before?"UPDATE":"CREATE",summary:"광고비 저장",before,after:{yearMonth:saved.yearMonth,media:saved.media,campaign:saved.campaign,amount:saved.amount}});return saved;});}

export async function deleteAdSpend(id: string, actor: { id: string; role: Role }) {
  if (actor.role !== "ADMIN") throw new Error("관리자만 광고비를 관리할 수 있습니다.");
  return prisma.$transaction(async (tx) => {
    const before = await tx.adSpend.findUnique({ where: { id } });
    if (!before) throw new Error("광고비 내역을 찾을 수 없습니다.");
    await tx.adSpend.delete({ where: { id } });
    await appendAudit(tx, {
      actorId: actor.id,
      entityType: "AdSpend",
      entityId: id,
      action: "DELETE",
      summary: "광고비 삭제",
      before: { yearMonth: before.yearMonth, media: before.media, campaign: before.campaign, amount: before.amount },
    });
  });
}

