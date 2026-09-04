import type { Prisma } from "@prisma/client";

export async function findDuplicateLeadIds(
  tx: Prisma.TransactionClient,
  phoneHash: string,
): Promise<string[]> {
  const contacts = await tx.leadContact.findMany({
    where: { phoneHash },
    select: { leadId: true },
    orderBy: { createdAt: "asc" },
    take: 10,
  });

  return contacts.map((contact) => contact.leadId);
}
