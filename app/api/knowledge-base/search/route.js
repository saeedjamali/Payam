import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// جستجوی هوشمند در پایگاه دانش
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "لطفا وارد شوید" }, { status: 401 });
    }

    const { query, categoryId, limit = 5 } = await request.json();

    if (!query || query.length < 3) {
      return NextResponse.json({ suggestions: [] });
    }

    // شرایط جستجو
    const where = {
      isActive: true,
      isApproved: true, // فقط موارد تایید شده
      ...(categoryId && { categoryId }),
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { content: { contains: query, mode: "insensitive" } },
        {
          tags: { hasSome: query.split(" ").filter((word) => word.length > 2) },
        },
      ],
    };

    const suggestions = await prisma.knowledgeBaseEntry.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        _count: {
          select: {
            ratings: true,
          },
        },
      },
      orderBy: [
        { helpfulCount: "desc" },
        { viewCount: "desc" },
        { createdAt: "desc" },
      ],
      take: limit,
    });

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Knowledge base search error:", error);
    return NextResponse.json(
      { error: "خطا در جستجوی پایگاه دانش" },
      { status: 500 }
    );
  }
}
