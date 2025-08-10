import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// POST /api/tickets/[id]/reclaim - بازپس‌گیری تیکت
export async function POST(request, { params }) {
  try {
    // Get complete session data like other APIs do
    let session = await getServerSession(authOptions);
    if (!session?.user?.id) {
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
      return NextResponse.json({ error: "لطفا وارد شوید" }, { status: 401 });
    }

    console.log(
      "RECLAIM API - Session user data:",
      JSON.stringify(session.user, null, 2)
    );

    if (!params || !params.id) {
      return NextResponse.json(
        { error: "شناسه تیکت معتبر نیست" },
        { status: 400 }
      );
    }

    const { id } = params;

    // ابتدا تیکت را پیدا کنیم
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        assignedToUser: true,
        previousAssignedToUser: true,
        referredByUser: true,
        messages: {
          where: {
            userId: { not: session.user.id }, // پیام‌های ارسال شده توسط کاربر جدید (نه خود ارجاع‌دهنده)
          },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "تیکت یافت نشد" }, { status: 404 });
    }

    console.log("RECLAIM API - Ticket data:", {
      id: ticket.id,
      status: ticket.status,
      referredByUserId: ticket.referredByUserId,
      assignedToUserId: ticket.assignedToUserId,
    });

    // بررسی دسترسی: فقط کسی که تیکت را ارجاع داده می‌تواند آن را بازپس‌گیری کند
    if (ticket.status !== "REFERRAL") {
      let errorMessage = "فقط تیکت‌های ارجاع شده قابل بازپس‌گیری هستند";
      if (ticket.status === "IN_PROGRESS") {
        errorMessage = "این تیکت قبلاً فعال شده و امکان بازپس‌گیری ندارد";
      }
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    console.log(
      "RECLAIM API - Comparing referredByUserId:",
      String(ticket.referredByUserId),
      "!==",
      String(session.user.id)
    );
    console.log(
      "RECLAIM API - Comparison result:",
      String(ticket.referredByUserId) !== String(session.user.id)
    );

    // تبدیل هر دو به string برای مقایسه امن
    if (String(ticket.referredByUserId) !== String(session.user.id)) {
      return NextResponse.json(
        {
          error: "فقط کسی که تیکت را ارجاع داده می‌تواند آن را بازپس‌گیری کند",
          debug: {
            ticketReferredBy: ticket.referredByUserId,
            currentUser: session.user.id,
            ticketReferredByString: String(ticket.referredByUserId),
            currentUserString: String(session.user.id),
          },
        },
        { status: 403 }
      );
    }

    // تا زمانی که تیکت در وضعیت REFERRAL باشد، امکان بازپس‌گیری وجود دارد
    // (شرط‌های قبلی برای چک کردن پیام یا باز کردن تیکت حذف شده)

    console.log(
      "RECLAIM API - Ticket is in REFERRAL status and can be reclaimed"
    );

    // ثبت تاریخچه بازپس‌گیری در TicketAssignment
    await prisma.ticketAssignment.create({
      data: {
        ticketId: id,
        fromRoleId: ticket.assignedToUser?.userRoles?.[0]?.roleId,
        toRoleId: ticket.previousAssignedToUser?.userRoles?.[0]?.roleId,
        note: `بازپس‌گیری توسط ${ticket.referredByUser.firstName} ${ticket.referredByUser.lastName}`,
      },
    });

    // بازگردانی تیکت به کاربر قبلی
    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: {
        status: "IN_PROGRESS", // یا "OPEN" بسته به منطق شما
        assignedToUserId: ticket.previousAssignedToUserId, // بازگشت به کاربر قبلی
        previousAssignedToUserId: null, // پاک کردن ارجاع قبلی
        referredAt: null,
        referredByUserId: null,
        lastActivityAt: new Date(),
      },
      include: {
        category: true,
        creator: true,
        sender: true,
        assignedToUser: true,
        referredByUser: true,
        previousAssignedToUser: true,
        messages: {
          include: {
            user: true,
            attachments: true,
          },
          orderBy: { createdAt: "asc" },
        },
        attachments: true,
        assignments: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "تیکت با موفقیت بازپس‌گیری شد",
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Reclaim ticket error:", error);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
