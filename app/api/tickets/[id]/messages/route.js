import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(request, { params }) {
  const guard = await ensurePermission(
    ["tickets", "ticket_management"],
    ["write", "edit"],
    request
  );
  if (guard) return guard;

  try {
    const { body, isInternal, attachments } = await request.json();

    if (!body) {
      return NextResponse.json(
        { error: "متن پیام الزامی است" },
        { status: 400 }
      );
    }

    // Get complete session data
    let session = await getServerSession(authOptions);
    if (!session?.user?.roles) {
      const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET,
      });
      if (token) {
        session = {
          user: {
            id: token.id,
            username: token.username,
            email: token.email,
            roles: token.roles,
            permissions: token.permissions,
          },
        };
      }
    }

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const message = await prisma.ticketMessage.create({
      data: {
        ticketId: params.id,
        userId: session.user.id,
        body,
        isInternal: Boolean(isInternal),
        // Create attachments if provided
        attachments:
          attachments && attachments.length > 0
            ? {
                create: attachments.map((att) => ({
                  url: att.url,
                  filename: att.filename,
                  contentType: att.contentType || att.type || "image/jpeg",
                  size: att.size,
                })),
              }
            : undefined,
      },
      include: {
        user: true,
        attachments: true,
      },
    });

    // بررسی تعداد پیام‌های قبلی و تغییر وضعیت به IN_PROGRESS در اولین پاسخ
    const messageCount = await prisma.ticketMessage.count({
      where: { ticketId: params.id },
    });

    // دریافت اطلاعات کامل تیکت
    const currentTicket = await prisma.ticket.findUnique({
      where: { id: params.id },
      select: {
        status: true,
        assignedToUserId: true,
        referredByUserId: true,
      },
    });

    const updateData = { lastActivityAt: new Date() };

    // شرایط تغییر وضعیت به IN_PROGRESS:
    // 1. اولین پیام پس از ایجاد تیکت (OPEN)
    // 2. پیام جدید در تیکت REFERRAL
    if (messageCount === 1 && currentTicket.status === "OPEN") {
      updateData.status = "IN_PROGRESS";
    } else if (currentTicket.status === "REFERRAL") {
      updateData.status = "IN_PROGRESS";
      // پاک کردن فیلدهای مربوط به ارجاع
      updateData.referredAt = null;
      updateData.referredByUserId = null;
      updateData.previousAssignedToUserId = null;

      // ثبت تاریخچه تغییر وضعیت از REFERRAL به IN_PROGRESS
      await prisma.ticketAssignment.create({
        data: {
          ticketId: params.id,
          note: `تغییر وضعیت از REFERRAL به IN_PROGRESS بعد از ثبت پیام`,
        },
      });
    }

    // Update ticket's last activity and potentially status
    await prisma.ticket.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error("Create message error:", error);
    return NextResponse.json({ error: "خطا در ارسال پیام" }, { status: 500 });
  }
}
