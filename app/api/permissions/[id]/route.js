import { NextResponse } from "next/server";
import { ensurePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/permissions/[id] - Get single permission
export async function GET(request, { params }) {
  const guard = await ensurePermission("system_settings", ["read"], request);
  if (guard) return guard;

  try {
    const { id } = params;

    const permission = await prisma.permission.findUnique({
      where: { id },
      include: {
        resource: true,
      },
    });

    if (!permission) {
      return NextResponse.json({ error: "دسترسی یافت نشد" }, { status: 404 });
    }

    return NextResponse.json({ permission });
  } catch (error) {
    console.error("Error fetching permission:", error);
    return NextResponse.json(
      { error: "خطا در دریافت دسترسی" },
      { status: 500 }
    );
  }
}

// PATCH /api/permissions/[id] - Update permission
export async function PATCH(request, { params }) {
  const guard = await ensurePermission("system_settings", ["write"], request);
  if (guard) return guard;

  try {
    const { id } = params;
    const body = await request.json();
    const { resourceId, action, name, description } = body;

    // Validation
    if (!resourceId || !action) {
      return NextResponse.json(
        { error: "منبع و عملیات الزامی است" },
        { status: 400 }
      );
    }

    // Check if resource exists
    const resource = await prisma.resource.findUnique({
      where: { id: resourceId },
    });

    if (!resource) {
      return NextResponse.json({ error: "منبع معتبر نیست" }, { status: 400 });
    }

    // Check if permission exists
    const existingPermission = await prisma.permission.findUnique({
      where: { id },
    });

    if (!existingPermission) {
      return NextResponse.json({ error: "دسترسی یافت نشد" }, { status: 404 });
    }

    // Check for duplicate (excluding current permission)
    const duplicate = await prisma.permission.findFirst({
      where: {
        resourceId,
        action,
        id: { not: id },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        { error: "این دسترسی قبلاً برای این منبع تعریف شده است" },
        { status: 400 }
      );
    }

    const permission = await prisma.permission.update({
      where: { id },
      data: {
        resourceId,
        action,
        name: name || null,
        description: description || null,
      },
      include: {
        resource: true,
      },
    });

    return NextResponse.json({ permission });
  } catch (error) {
    console.error("Error updating permission:", error);
    return NextResponse.json(
      { error: "خطا در بروزرسانی دسترسی" },
      { status: 500 }
    );
  }
}

// DELETE /api/permissions/[id] - Delete permission
export async function DELETE(request, { params }) {
  const guard = await ensurePermission("system_settings", ["delete"], request);
  if (guard) return guard;

  try {
    const { id } = params;

    // Check if permission exists
    const existingPermission = await prisma.permission.findUnique({
      where: { id },
    });

    if (!existingPermission) {
      return NextResponse.json({ error: "دسترسی یافت نشد" }, { status: 404 });
    }

    // Check if permission is being used by any roles
    const rolePermissions = await prisma.rolePermission.findMany({
      where: { permissionId: id },
    });

    if (rolePermissions.length > 0) {
      return NextResponse.json(
        {
          error: "این دسترسی توسط یک یا چند نقش استفاده می‌شود و قابل حذف نیست",
        },
        { status: 400 }
      );
    }

    await prisma.permission.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting permission:", error);
    return NextResponse.json({ error: "خطا در حذف دسترسی" }, { status: 500 });
  }
}
