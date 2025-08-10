import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

export async function GET(request) {
  const guard = await ensurePermission("system_settings", ["read"], request);
  if (guard) return guard;
  const organizations = await prisma.organization.findMany({
    include: { level: true, parent: true, children: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ organizations });
}

export async function POST(request) {
  const guard = await ensurePermission(
    "system_settings",
    ["write", "edit"],
    request
  );
  if (guard) return guard;
  const body = await request.json();
  const { name, code, levelId, parentId, address, phone, email, description } =
    body;
  const created = await prisma.organization.create({
    data: {
      name,
      code: code || null,
      levelId,
      parentId: parentId || null,
      address,
      phone,
      email,
      description,
    },
  });
  return NextResponse.json({ organization: created });
}
