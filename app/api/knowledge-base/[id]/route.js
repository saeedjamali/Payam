import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

// دریافت ورودی خاص
export async function GET(request, { params }) {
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

    const entry = await prisma.knowledgeBaseEntry.findUnique({
      where: {
        id: params.id,
        isActive: true,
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
        sourceTicket: {
          select: {
            id: true,
            title: true,
          },
        },
        sourceMessage: {
          select: {
            id: true,
            body: true,
          },
        },
        _count: {
          select: {
            ratings: true,
          },
        },
      },
    });

    if (!entry) {
      return NextResponse.json(
        { error: "ورودی پایگاه دانش یافت نشد" },
        { status: 404 }
      );
    }

    // دریافت امتیاز کاربر فعلی
    const userRating = await prisma.knowledgeBaseRating.findUnique({
      where: {
        entryId_userId: {
          entryId: params.id,
          userId: user.id,
        },
      },
    });

    // افزایش تعداد مشاهده
    await prisma.knowledgeBaseEntry.update({
      where: { id: params.id },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json({
      entry: {
        ...entry,
        totalRatings: entry._count.ratings,
      },
      userRating: userRating?.isHelpful || null,
    });
  } catch (error) {
    console.error("Knowledge base entry fetch error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت ورودی پایگاه دانش" },
      { status: 500 }
    );
  }
}

// ویرایش ورودی
export async function PATCH(request, { params }) {
  const guard = await ensurePermission(["knowledge_base"], ["edit"], request);
  if (guard) return guard;

  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    const session = await getServerSession(authOptions);

    if (!token || !session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = token; // token has complete user info
    const { title, content, categoryId, tags, isApproved } =
      await request.json();

    // بررسی وجود ورودی
    const existingEntry = await prisma.knowledgeBaseEntry.findUnique({
      where: { id: params.id },
      include: { author: true },
    });

    if (!existingEntry) {
      return NextResponse.json(
        { error: "ورودی پایگاه دانش یافت نشد" },
        { status: 404 }
      );
    }

    // بررسی مجوز ویرایش (نویسنده، مدیر، یا کسی که دسترسی edit دارد)
    const isAdmin = user?.roles?.some((r) => r.code === "system_admin");
    const canEdit =
      existingEntry.authorId === user.id ||
      isAdmin ||
      user.permissions?.some(
        (p) => p.resource === "knowledge_base" && p.action === "edit"
      );

    if (!canEdit) {
      return NextResponse.json(
        { error: "شما مجوز ویرایش این ورودی را ندارید" },
        { status: 403 }
      );
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (tags !== undefined) updateData.tags = tags;

    // فقط مدیران می‌توانند وضعیت تایید را تغییر دهند
    if (
      isApproved !== undefined &&
      (isAdmin ||
        user.permissions?.some(
          (p) => p.resource === "knowledge_base" && p.action === "edit"
        ))
    ) {
      updateData.isApproved = isApproved;
    }

    const entry = await prisma.knowledgeBaseEntry.update({
      where: { id: params.id },
      data: updateData,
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
      },
    });

    return NextResponse.json({
      success: true,
      entry,
      message: "ورودی پایگاه دانش به‌روزرسانی شد",
    });
  } catch (error) {
    console.error("Knowledge base entry update error:", error);
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی ورودی پایگاه دانش" },
      { status: 500 }
    );
  }
}

// حذف ورودی
export async function DELETE(request, { params }) {
  const guard = await ensurePermission(["knowledge_base"], ["delete"], request);
  if (guard) return guard;

  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    const session = await getServerSession(authOptions);

    if (!token || !session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = token; // token has complete user info

    // بررسی وجود ورودی
    const existingEntry = await prisma.knowledgeBaseEntry.findUnique({
      where: { id: params.id },
      include: { author: true },
    });

    if (!existingEntry) {
      return NextResponse.json(
        { error: "ورودی پایگاه دانش یافت نشد" },
        { status: 404 }
      );
    }

    // بررسی مجوز حذف (نویسنده، مدیر، یا کسی که دسترسی delete دارد)
    const isAdmin = user?.roles?.some((r) => r.code === "system_admin");
    const canDelete =
      existingEntry.authorId === user.id ||
      isAdmin ||
      user.permissions?.some(
        (p) => p.resource === "knowledge_base" && p.action === "delete"
      );

    if (!canDelete) {
      return NextResponse.json(
        { error: "شما مجوز حذف این ورودی را ندارید" },
        { status: 403 }
      );
    }

    // حذف نرم (تغییر وضعیت به غیرفعال)
    await prisma.knowledgeBaseEntry.update({
      where: { id: params.id },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: "ورودی پایگاه دانش حذف شد",
    });
  } catch (error) {
    console.error("Knowledge base entry delete error:", error);
    return NextResponse.json(
      { error: "خطا در حذف ورودی پایگاه دانش" },
      { status: 500 }
    );
  }
}
