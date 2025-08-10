import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

export async function GET(request) {
  const guard = await ensurePermission("system_settings", ["read"], request);
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";
    const resourceId = searchParams.get("resourceId") || "";
    const action = searchParams.get("action") || "";
    const page = parseInt(searchParams.get("page")) || 1;
    const pageSize = parseInt(searchParams.get("pageSize")) || 10;

    // Build where clause
    const where = {};

    if (resourceId) {
      where.resourceId = resourceId;
    }

    if (action) {
      where.action = action;
    }

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { resource: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    // Get total count
    const total = await prisma.permission.count({ where });

    // Get permissions with pagination
    const permissions = await prisma.permission.findMany({
      where,
      include: { resource: true },
      orderBy: [{ resource: { name: "asc" } }, { action: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // Get all resources for filters
    const resources = await prisma.resource.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json({
      permissions,
      resources,
      total,
      page,
      pageSize,
      q,
    });
  } catch (error) {
    console.error("Error fetching permissions:", error);
    return NextResponse.json(
      { error: "❌ خطا در دریافت دسترسی‌ها!" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const guard = await ensurePermission(
    "system_settings",
    ["write", "edit"],
    request
  );
  if (guard) return guard;

  try {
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
      return NextResponse.json(
        { error: "منبع انتخابی معتبر نیست" },
        { status: 400 }
      );
    }

    // Check for duplicate permission
    const existingPermission = await prisma.permission.findFirst({
      where: {
        resourceId,
        action,
      },
      include: {
        resource: true,
      },
    });

    if (existingPermission) {
      const actionLabels = {
        read: "خواندن",
        write: "نوشتن",
        edit: "ویرایش",
        delete: "حذف",
      };

      return NextResponse.json(
        {
          error: `❌ دسترسی تکراری!\n\nدسترسی "${
            actionLabels[action] || action
          }" برای منبع "${
            existingPermission.resource.name
          }" قبلاً تعریف شده است.\n\n💡 راهکار: دسترسی موجود را ویرایش کنید یا عملیات دیگری انتخاب کنید.`,
        },
        { status: 400 }
      );
    }

    const created = await prisma.permission.create({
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

    return NextResponse.json({ permission: created });
  } catch (error) {
    console.error("Error creating permission:", error);

    // Handle specific Prisma errors
    if (error.code === "P2002") {
      // Unique constraint violation
      return NextResponse.json(
        {
          error:
            "❌ دسترسی تکراری!\n\nاین دسترسی قبلاً برای این منبع تعریف شده است.\n\n💡 لطفاً دسترسی موجود را بررسی کنید.",
        },
        { status: 400 }
      );
    }

    if (error.code === "P2003") {
      // Foreign key constraint violation
      return NextResponse.json(
        {
          error:
            "❌ خطا در ارتباط!\n\nمنبع انتخابی معتبر نیست.\n\n💡 لطفاً منبع دیگری انتخاب کنید.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "❌ خطا در ایجاد دسترسی!\n\nلطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
