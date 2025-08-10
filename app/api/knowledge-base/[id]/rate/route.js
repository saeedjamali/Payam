import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// امتیازدهی به ورودی پایگاه دانش
export async function POST(request, { params }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "لطفا وارد شوید" }, { status: 401 });
    }

    const { isHelpful } = await request.json();

    if (typeof isHelpful !== "boolean") {
      return NextResponse.json(
        { error: "نوع امتیاز نامعتبر است" },
        { status: 400 }
      );
    }

    // بررسی وجود ورودی
    const entry = await prisma.knowledgeBaseEntry.findUnique({
      where: {
        id: params.id,
        isActive: true,
        isApproved: true,
      },
    });

    if (!entry) {
      return NextResponse.json(
        { error: "ورودی پایگاه دانش یافت نشد" },
        { status: 404 }
      );
    }

    // بررسی امتیاز قبلی کاربر
    const existingRating = await prisma.knowledgeBaseRating.findUnique({
      where: {
        entryId_userId: {
          entryId: params.id,
          userId: session.user.id,
        },
      },
    });

    let ratingChange = 0;

    if (existingRating) {
      // به‌روزرسانی امتیاز موجود
      if (existingRating.isHelpful !== isHelpful) {
        await prisma.knowledgeBaseRating.update({
          where: { id: existingRating.id },
          data: { isHelpful },
        });

        // محاسبه تغییر امتیاز
        if (existingRating.isHelpful && !isHelpful) {
          ratingChange = -1; // از مثبت به منفی
        } else if (!existingRating.isHelpful && isHelpful) {
          ratingChange = 1; // از منفی به مثبت
        }
      }
    } else {
      // ایجاد امتیاز جدید
      await prisma.knowledgeBaseRating.create({
        data: {
          entryId: params.id,
          userId: session.user.id,
          isHelpful,
        },
      });

      ratingChange = isHelpful ? 1 : 0; // فقط امتیاز مثبت کانتر را افزایش می‌دهد
    }

    // به‌روزرسانی شمارنده امتیازات مفید
    if (ratingChange !== 0) {
      await prisma.knowledgeBaseEntry.update({
        where: { id: params.id },
        data: {
          helpfulCount: {
            increment: ratingChange,
          },
        },
      });
    }

    // دریافت آمار به‌روز
    const stats = await prisma.knowledgeBaseRating.groupBy({
      by: ["isHelpful"],
      where: { entryId: params.id },
      _count: true,
    });

    const helpfulCount = stats.find((s) => s.isHelpful)?._count || 0;
    const notHelpfulCount = stats.find((s) => !s.isHelpful)?._count || 0;

    return NextResponse.json({
      success: true,
      message: "امتیاز شما ثبت شد",
      rating: {
        isHelpful,
        helpfulCount,
        notHelpfulCount,
        totalCount: helpfulCount + notHelpfulCount,
      },
    });
  } catch (error) {
    console.error("Knowledge base rating error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "شما قبلاً به این ورودی امتیاز داده‌اید" },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "خطا در ثبت امتیاز" }, { status: 500 });
  }
}

// دریافت امتیاز کاربر برای ورودی خاص
export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ userRating: null });
    }

    const rating = await prisma.knowledgeBaseRating.findUnique({
      where: {
        entryId_userId: {
          entryId: params.id,
          userId: session.user.id,
        },
      },
    });

    // آمار کلی
    const stats = await prisma.knowledgeBaseRating.groupBy({
      by: ["isHelpful"],
      where: { entryId: params.id },
      _count: true,
    });

    const helpfulCount = stats.find((s) => s.isHelpful)?._count || 0;
    const notHelpfulCount = stats.find((s) => !s.isHelpful)?._count || 0;

    return NextResponse.json({
      userRating: rating?.isHelpful || null,
      stats: {
        helpfulCount,
        notHelpfulCount,
        totalCount: helpfulCount + notHelpfulCount,
      },
    });
  } catch (error) {
    console.error("Knowledge base rating fetch error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت امتیاز" },
      { status: 500 }
    );
  }
}
