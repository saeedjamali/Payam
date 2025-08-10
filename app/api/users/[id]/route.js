import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureAdmin, ensurePermission } from "@/lib/auth";

export async function PATCH(request, { params }) {
  const guard = await ensurePermission(
    "user_management",
    ["edit", "write"],
    request
  );
  if (guard) return guard;
  const { id } = params;
  const body = await request.json();
  const { email, phone, firstName, lastName, isActive } = body;
  const updated = await prisma.user.update({
    where: { id },
    data: {
      email: email ?? undefined,
      phone: phone ?? undefined,
      firstName: firstName ?? undefined,
      lastName: lastName ?? undefined,
      isActive: typeof isActive === "boolean" ? isActive : undefined,
    },
  });
  return NextResponse.json({ user: updated });
}

export async function DELETE(request, { params }) {
  const guard = await ensurePermission("user_management", ["delete"], request);
  if (guard) return guard;
  const { id } = params;
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
