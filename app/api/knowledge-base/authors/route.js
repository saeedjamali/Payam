import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

// دریافت لیست نویسندگان پایگاه دانش
export async function GET(request) {
  const guard = await ensurePermission(["knowledge_base"], ["read"], request);
  if (guard) return guard;

  try {
    // دریافت کاربرانی که حداقل یک ورودی در پایگاه دانش دارند
    const authors = await prisma.user.findMany({
      where: {
        knowledgeEntries: {
          some: {
            isActive: true,
          },
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
        _count: {
          select: {
            knowledgeEntries: {
              where: {
                isActive: true,
              },
            },
          },
        },
      },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    });

    return NextResponse.json({
      success: true,
      authors,
    });
  } catch (error) {
    console.error("Authors fetch error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت نویسندگان" },
      { status: 500 }
    );
  }
}
