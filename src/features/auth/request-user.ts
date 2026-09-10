import { verifySessionToken } from "./session";
import { prisma } from "@/lib/db";

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  const item = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  if (!item) return null;
  try {
    return decodeURIComponent(item.slice(name.length + 1));
  } catch {
    return null;
  }
}

export async function getRequestUser(request: Request) {
  const secret = process.env.AUTH_SECRET;
  const token = readCookie(request.headers.get("cookie"), "leadflow_session");
  if (!secret || !token) return null;

  const session = verifySessionToken(token, secret);
  if (!session) return null;

  return prisma.user.findFirst({
    where: { id: session.id, isActive: true, sessionVersion: session.sessionVersion },
    select: { id: true, role: true },
  });
}
