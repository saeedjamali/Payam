import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

export async function GET(request) {
  const guard = await ensurePermission(
    ["system_settings", "tickets", "ticket_management"],
    ["read"],
    request
  );
  if (guard) return guard;

  const categories = await prisma.ticketCategory.findMany({
    include: {
      children: {
        include: {
          children: {
            include: {
              children: true, // Support up to 4 levels deep
            },
          },
        },
      },
      parent: true,
      _count: {
        select: {
          tickets: true,
          knowledgeEntries: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ categories });
}

export async function POST(request) {
  const guard = await ensurePermission(
    ["system_settings", "ticket_management"],
    ["write", "edit"],
    request
  );
  if (guard) return guard;

  try {
    const { name, code, parentId, description } = await request.json();

    if (!name) {
      return NextResponse.json({ error: "نام الزامی است" }, { status: 400 });
    }

    // Check for duplicate code if provided
    if (code) {
      const existing = await prisma.ticketCategory.findUnique({
        where: { code },
      });
      if (existing) {
        return NextResponse.json({ error: "کد تکراری است" }, { status: 400 });
      }
    }

    const created = await prisma.ticketCategory.create({
      data: {
        name,
        code: code || null,
        parentId: parentId || null,
        description,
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

    return NextResponse.json({ category: created });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد دسته‌بندی" },
      { status: 500 }
    );
  }
}
