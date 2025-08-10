import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

export async function GET(request, { params }) {
  const guard = await ensurePermission(
    ["system_settings", "tickets", "ticket_management"],
    ["read"],
    request
  );
  if (guard) return guard;

  const category = await prisma.ticketCategory.findUnique({
    where: { id: params.id },
    include: {
      parent: true,
      children: {
        include: {
          children: true,
        },
      },
      _count: {
        select: {
          tickets: true,
          knowledgeEntries: true,
        },
      },
    },
  });

  if (!category) {
    return NextResponse.json({ error: "دسته‌بندی یافت نشد" }, { status: 404 });
  }

  return NextResponse.json({ category });
}

export async function PATCH(request, { params }) {
  const guard = await ensurePermission(
    ["system_settings", "ticket_management"],
    ["write", "edit"],
    request
  );
  if (guard) return guard;

  try {
    const { name, code, parentId, description, isActive } =
      await request.json();

    // Check for duplicate code if provided and different from current
    if (code) {
      const existing = await prisma.ticketCategory.findFirst({
        where: {
          code,
          id: { not: params.id },
        },
      });
      if (existing) {
        return NextResponse.json({ error: "کد تکراری است" }, { status: 400 });
      }
    }

    // Prevent setting parent to self or creating circular reference
    if (parentId === params.id) {
      return NextResponse.json(
        { error: "نمی‌توان دسته را والد خودش قرار داد" },
        { status: 400 }
      );
    }

    const updated = await prisma.ticketCategory.update({
      where: { id: params.id },
      data: {
        name: name ?? undefined,
        code: code === "" ? null : code ?? undefined,
        parentId: parentId === "" ? null : parentId ?? undefined,
        description: description ?? undefined,
        isActive: typeof isActive === "boolean" ? isActive : undefined,
      },
      include: {
        parent: true,
        children: true,
        _count: {
          select: {
            tickets: true,
            knowledgeEntries: true,
          },
        },
      },
    });

    return NextResponse.json({ category: updated });
  } catch (error) {
    console.error("Update category error:", error);
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی دسته‌بندی" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const guard = await ensurePermission(
    ["system_settings", "ticket_management"],
    ["delete"],
    request
  );
  if (guard) return guard;

  try {
    // Check if category has tickets or children
    const category = await prisma.ticketCategory.findUnique({
      where: { id: params.id },
      include: {
        children: true,
        _count: {
          select: {
            tickets: true,
            knowledgeEntries: true,
          },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "دسته‌بندی یافت نشد" },
        { status: 404 }
      );
    }

    if (category.children.length > 0) {
      return NextResponse.json(
        {
          error: "نمی‌توان دسته‌ای را که دارای زیردسته است حذف کرد",
        },
        { status: 400 }
      );
    }

    if (category._count.tickets > 0 || category._count.knowledgeEntries > 0) {
      return NextResponse.json(
        {
          error:
            "نمی‌توان دسته‌ای را که دارای تیکت یا مطلب پایگاه دانش است حذف کرد",
        },
        { status: 400 }
      );
    }

    await prisma.ticketCategory.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete category error:", error);
    return NextResponse.json(
      { error: "خطا در حذف دسته‌بندی" },
      { status: 500 }
    );
  }
}
