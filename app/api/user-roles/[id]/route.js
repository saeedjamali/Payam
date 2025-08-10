import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureAdmin } from "@/lib/auth";

export async function PATCH(request, { params }) {
  const guard = await ensureAdmin();
  if (guard) return guard;
  const { id } = params; // userRole id
  const { roleId, organizationId, isActive } = await request.json();
  const existing = await prisma.userRole.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "نقش کاربر یافت نشد" }, { status: 404 });
  }

  let userOrganizationId = undefined;
  if (organizationId !== undefined) {
    if (!organizationId) {
      userOrganizationId = null; // clear
    } else {
      let userOrg = await prisma.userOrganization.findUnique({
        where: {
          userId_organizationId: { userId: existing.userId, organizationId },
        },
      });
      if (!userOrg) {
        userOrg = await prisma.userOrganization.create({
          data: { userId: existing.userId, organizationId, isActive: true },
        });
      }
      userOrganizationId = userOrg.id;
    }
  }

  const updated = await prisma.userRole.update({
    where: { id },
    data: {
      roleId: roleId ?? undefined,
      organizationId: userOrganizationId,
      isActive: typeof isActive === "boolean" ? isActive : undefined,
    },
    include: {
      role: { include: { level: true } },
      organization: { include: { organization: true } },
    },
  });

  return NextResponse.json({ userRole: updated });
}

export async function DELETE(request, { params }) {
  const guard = await ensureAdmin();
  if (guard) return guard;
  const { id } = params;
  await prisma.userRole.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
