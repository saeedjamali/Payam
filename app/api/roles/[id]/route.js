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
  const { name, code, levelId, description, isActive } = await request.json();
  const updated = await prisma.role.update({
    where: { id },
    data: {
      name: name ?? undefined,
      code: code ?? undefined,
      levelId: levelId ?? undefined,
      description: description ?? undefined,
      isActive: typeof isActive === "boolean" ? isActive : undefined,
    },
    include: { level: true, rolePermissions: true },
  });
  return NextResponse.json({ role: updated });
}

export async function DELETE(request, { params }) {
  const guard = await ensurePermission("system_settings", ["delete"], request);
  if (guard) return guard;
  const { id } = params;
  await prisma.role.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
