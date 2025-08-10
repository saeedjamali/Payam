import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

export async function GET(request) {
  const guard = await ensurePermission("system_settings", ["read"], request);
  if (guard) return guard;
  const resources = await prisma.resource.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ resources });
}

export async function POST(request) {
  const guard = await ensurePermission(
    "system_settings",
    ["write", "edit"],
    request
  );
  if (guard) return guard;
  try {
    const { name, code, module, description } = await request.json();
    if (!name || !code || !module) {
      return NextResponse.json(
        { error: "نام، کد و ماژول الزامی است" },
        { status: 400 }
      );
    }
    const created = await prisma.resource.create({
      data: { name, code, module, description },
    });
    return NextResponse.json({ resource: created });
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "کد منبع تکراری است" },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "خطا در ایجاد منبع" }, { status: 500 });
  }
}
