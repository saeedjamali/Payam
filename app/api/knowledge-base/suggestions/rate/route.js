import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// امتیازدهی به پیشنهادات پایگاه دانش
export async function POST(request) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    const session = await getServerSession(authOptions);

    if (!token || !session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = token;
    const { entryId, isHelpful, ticketId } = await request.json();

    if (!entryId || typeof isHelpful !== "boolean") {
      return NextResponse.json(
        { error: "شناسه ورودی و امتیاز الزامی هستند" },
        { status: 400 }
      );
    }

    // بررسی وجود ورودی پایگاه دانش
    const entry = await prisma.knowledgeBaseEntry.findUnique({
      where: { id: entryId, isActive: true, isApproved: true },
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
          entryId: entryId,
          userId: user.id,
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
        if (isHelpful && !existingRating.isHelpful) {
          ratingChange = 1; // از غیرمفید به مفید
        } else if (!isHelpful && existingRating.isHelpful) {
          ratingChange = -1; // از مفید به غیرمفید
        }
      }
    } else {
      // ایجاد امتیاز جدید
      await prisma.knowledgeBaseRating.create({
        data: {
          entryId: entryId,
          userId: user.id,
          isHelpful,
        },
      });

      ratingChange = isHelpful ? 1 : 0;
    }

    // به‌روزرسانی تعداد امتیازات مفید
    if (ratingChange !== 0) {
      await prisma.knowledgeBaseEntry.update({
        where: { id: entryId },
        data: {
          helpfulCount: {
            increment: ratingChange,
          },
        },
      });
    }

    // ثبت تاریخچه استفاده (اختیاری)
    if (ticketId) {
      try {
        await prisma.$executeRaw`
          INSERT INTO payam.knowledge_usage_log (entry_id, user_id, ticket_id, is_helpful, created_at)
          VALUES (${entryId}, ${user.id}, ${ticketId}, ${isHelpful}, NOW())
          ON CONFLICT (entry_id, user_id, ticket_id) 
          DO UPDATE SET is_helpful = ${isHelpful}, updated_at = NOW()
        `;
      } catch (logError) {
        // اگر جدول log وجود نداشت، نادیده بگیریم
        console.log("Knowledge usage log not available:", logError.message);
      }
    }

    // دریافت آمار به‌روز شده
    const updatedEntry = await prisma.knowledgeBaseEntry.findUnique({
      where: { id: entryId },
      include: {
        _count: {
          select: {
            ratings: true,
          },
        },
      },
    });

    const helpfulPercentage =
      updatedEntry._count.ratings > 0
        ? Math.round(
            (updatedEntry.helpfulCount / updatedEntry._count.ratings) * 100
          )
        : 0;

    return NextResponse.json({
      success: true,
      message: isHelpful ? "امتیاز مثبت ثبت شد" : "امتیاز منفی ثبت شد",
      entry: {
        id: updatedEntry.id,
        helpfulCount: updatedEntry.helpfulCount,
        totalRatings: updatedEntry._count.ratings,
        helpfulPercentage,
      },
      userRating: isHelpful,
    });
  } catch (error) {
    console.error("Knowledge base rating error:", error);
    return NextResponse.json({ error: "خطا در ثبت امتیاز" }, { status: 500 });
  }
}
