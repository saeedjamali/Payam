import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

export async function POST(request) {
  const guard = await ensurePermission("user_management", ["write"], request);
  if (guard) return guard;
  try {
    const body = await request.json();
    const { userId, roleId, organizationId } = body;

    let userOrganizationId = null;
    if (organizationId) {
      // Ensure a UserOrganization record exists for (userId, organizationId)
      let userOrg = await prisma.userOrganization.findUnique({
        where: { userId_organizationId: { userId, organizationId } },
      });
      if (!userOrg) {
        userOrg = await prisma.userOrganization.create({
          data: { userId, organizationId, isActive: true },
        });
      }
      userOrganizationId = userOrg.id;
    }

    const created = await prisma.userRole.create({
      data: { userId, roleId, organizationId: userOrganizationId },
    });
    return NextResponse.json({ userRole: created });
  } catch (error) {
    console.error("Assign role error:", error);
    return NextResponse.json({ error: "خطا در تخصیص نقش" }, { status: 500 });
  }
}

export async function DELETE(request) {
  const guard = await ensurePermission("user_management", ["delete"], request);
  if (guard) return guard;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    await prisma.userRole.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete user role error:", error);
    return NextResponse.json(
      { error: "خطا در حذف نقش کاربر" },
      { status: 500 }
    );
  }
}
