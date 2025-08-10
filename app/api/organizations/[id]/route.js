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
  const {
    name,
    code,
    levelId,
    parentId,
    address,
    phone,
    email,
    description,
    isActive,
  } = await request.json();
  const updated = await prisma.organization.update({
    where: { id },
    data: {
      name: name ?? undefined,
      code: code ?? undefined,
      levelId: levelId ?? undefined,
      parentId: parentId === undefined ? undefined : parentId || null,
      address: address ?? undefined,
      phone: phone ?? undefined,
      email: email ?? undefined,
      description: description ?? undefined,
      isActive: typeof isActive === "boolean" ? isActive : undefined,
    },
  });
  return NextResponse.json({ organization: updated });
}

export async function DELETE(request, { params }) {
  const guard = await ensurePermission("system_settings", ["delete"], request);
  if (guard) return guard;
  const { id } = params;
  await prisma.organization.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
