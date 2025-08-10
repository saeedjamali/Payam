import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

export async function PATCH(request, { params }) {
  const guard = await ensurePermission(
    "system_settings",
    ["edit", "write"],
    request
  );
  if (guard) return guard;
  const { id } = params;
  const { name, code, module, description } = await request.json();
  try {
    const updated = await prisma.resource.update({
      where: { id },
      data: {
        name: name ?? undefined,
        code: code ?? undefined,
        module: module ?? undefined,
        description: description ?? undefined,
      },
    });
    return NextResponse.json({ resource: updated });
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "کد منبع تکراری است" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "خطا در بروزرسانی منبع" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const guard = await ensurePermission("system_settings", ["delete"], request);
  if (guard) return guard;
  const { id } = params;
  await prisma.resource.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
