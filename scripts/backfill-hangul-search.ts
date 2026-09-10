import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { getChoseong } from "es-hangul";

function searchDocument(value: string) {
  const normalized = value.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
  return { normalized, choseong: getChoseong(normalized, { keepNonHangul: true }) };
}

function client() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  const databaseUrl = new URL(process.env.DATABASE_URL);
  if (process.env.DB_HOST) databaseUrl.hostname = process.env.DB_HOST;
  if (process.env.DB_PORT) databaseUrl.port = process.env.DB_PORT;
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl.toString() }) });
}

async function main() {
  const prisma = client();
  try {
    const contacts = await prisma.leadContact.findMany({ where: { OR: [{ nameSearch: "" }, { nameChoseong: "" }] }, select: { id: true, name: true } });
    for (const contact of contacts) {
      const document = searchDocument(contact.name);
      await prisma.leadContact.update({ where: { id: contact.id }, data: { nameSearch: document.normalized, nameChoseong: document.choseong } });
    }
    const vehicles = await prisma.leadVehicle.findMany({ where: { OR: [{ carModelSearch: "" }, { carModelChoseong: "" }] }, select: { id: true, carModel: true } });
    for (const vehicle of vehicles) {
      const document = searchDocument(vehicle.carModel);
      await prisma.leadVehicle.update({ where: { id: vehicle.id }, data: { carModelSearch: document.normalized, carModelChoseong: document.choseong } });
    }
    console.log(`Backfilled ${contacts.length} contacts and ${vehicles.length} vehicles.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
