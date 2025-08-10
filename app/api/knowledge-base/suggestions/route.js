import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// دریافت پیشنهادات پایگاه دانش بر اساس دسته‌بندی خطا
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { categoryId, title, description } = await request.json();

    if (!categoryId) {
      return NextResponse.json(
        { error: "دسته‌بندی خطا الزامی است" },
        { status: 400 }
      );
    }

    // جستجوی پیشنهادات بر اساس دسته‌بندی و کلمات کلیدی
    const suggestions = await prisma.knowledgeBaseEntry.findMany({
      where: {
        AND: [
          { isActive: true },
          { isApproved: true },
          {
            OR: [
              { categoryId: categoryId },
              // جستجو در تگ‌ها
              {
                tags: {
                  hasSome: [categoryId],
                },
              },
              // جستجو در عنوان و محتوا اگر title یا description ارائه شده
              ...(title
                ? [
                    {
                      OR: [
                        { title: { contains: title, mode: "insensitive" } },
                        { content: { contains: title, mode: "insensitive" } },
                      ],
                    },
                  ]
                : []),
              ...(description
                ? [
                    {
                      OR: [
                        {
                          title: { contains: description, mode: "insensitive" },
                        },
                        {
                          content: {
                            contains: description,
                            mode: "insensitive",
                          },
                        },
                      ],
                    },
                  ]
                : []),
            ],
          },
        ],
      },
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
      take: 10, // حداکثر 10 پیشنهاد
    });

    // محاسبه درصد مفید بودن برای هر پیشنهاد
    const suggestionsWithStats = suggestions.map((suggestion) => {
      const totalRatings = suggestion._count.ratings;
      const helpfulPercentage =
        totalRatings > 0
          ? Math.round((suggestion.helpfulCount / totalRatings) * 100)
          : 0;

      return {
        ...suggestion,
        helpfulPercentage,
        totalRatings,
      };
    });

    return NextResponse.json({
      success: true,
      suggestions: suggestionsWithStats,
      count: suggestionsWithStats.length,
    });
  } catch (error) {
    console.error("Knowledge base suggestions error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت پیشنهادات پایگاه دانش" },
      { status: 500 }
    );
  }
}
