import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// POST /api/tickets/[id]/refer - ارجاع تیکت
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
      "REFER API - Session user data:",
      JSON.stringify(session.user, null, 2)
    );

    if (!params || !params.id) {
      return NextResponse.json(
        { error: "شناسه تیکت معتبر نیست" },
        { status: 400 }
      );
    }

    const { id } = params;
    const body = await request.json();
    const { assignedToUserId, note } = body;

    if (!assignedToUserId) {
      return NextResponse.json(
        { error: "لطفا کاربر مقصد را انتخاب کنید" },
        { status: 400 }
      );
    }

    // بررسی وجود تیکت
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        assignedToUser: true,
        creator: true,
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "تیکت یافت نشد" }, { status: 404 });
    }

    console.log("REFER API - Ticket data:", {
      id: ticket.id,
      assignedToUserId: ticket.assignedToUserId,
      status: ticket.status,
    });

    // بررسی دسترسی: فقط کاربری که تیکت به او assign شده می‌تواند ارجاع دهد
    // تبدیل هر دو به string برای مقایسه امن
    console.log(
      "REFER API - Comparing IDs:",
      String(ticket.assignedToUserId),
      "!==",
      String(session.user.id)
    );
    console.log(
      "REFER API - Comparison result:",
      String(ticket.assignedToUserId) !== String(session.user.id)
    );

    if (String(ticket.assignedToUserId) !== String(session.user.id)) {
      return NextResponse.json(
        {
          error: "فقط کاربر دریافت‌کننده می‌تواند تیکت را ارجاع دهد",
          debug: {
            ticketAssignedTo: ticket.assignedToUserId,
            currentUser: session.user.id,
            ticketAssignedToString: String(ticket.assignedToUserId),
            currentUserString: String(session.user.id),
          },
        },
        { status: 403 }
      );
    }

    // بررسی وضعیت تیکت - فقط تیکت‌های OPEN، IN_PROGRESS یا REFERRAL قابل ارجاع هستند
    if (!["OPEN", "IN_PROGRESS", "REFERRAL"].includes(ticket.status)) {
      return NextResponse.json(
        { error: "این تیکت در وضعیت فعلی قابل ارجاع نیست" },
        { status: 400 }
      );
    }

    // بررسی کاربر مقصد
    const targetUser = await prisma.user.findUnique({
      where: { id: assignedToUserId },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                level: true,
              },
            },
          },
        },
        primaryOrganization: {
          include: {
            level: true,
          },
        },
      },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "کاربر مقصد یافت نشد" },
        { status: 404 }
      );
    }

    // بررسی سطح کاربر فعلی
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                level: true,
              },
            },
          },
        },
        primaryOrganization: {
          include: {
            level: true,
          },
        },
      },
    });

    if (!currentUser || !currentUser.primaryOrganization) {
      return NextResponse.json(
        { error: "اطلاعات کاربر فعلی کامل نیست" },
        { status: 400 }
      );
    }

    // بررسی اینکه آیا کاربر مقصد در همان سطح یا سطح بالاتر است
    const currentUserLevel = currentUser.primaryOrganization.level.hierarchy;
    const targetUserLevel = targetUser.primaryOrganization?.level?.hierarchy;

    if (!targetUserLevel) {
      return NextResponse.json(
        { error: "سطح سازمانی کاربر مقصد مشخص نیست" },
        { status: 400 }
      );
    }

    // کاربر می‌تواند به همان سطح یا سطح بالاتر ارجاع دهد
    if (targetUserLevel < currentUserLevel) {
      return NextResponse.json(
        { error: "شما فقط می‌توانید به نقش‌های هم‌سطح یا بالاتر ارجاع دهید" },
        { status: 403 }
      );
    }

    // ثبت تاریخچه ارجاع در TicketAssignment
    await prisma.ticketAssignment.create({
      data: {
        ticketId: id,
        fromRoleId: currentUser.userRoles[0]?.roleId,
        toRoleId: targetUser.userRoles[0]?.roleId,
        fromOrganizationId: currentUser.primaryOrganizationId,
        toOrganizationId: targetUser.primaryOrganizationId,
        note:
          note || `ارجاع توسط ${currentUser.firstName} ${currentUser.lastName}`,
      },
    });

    // بروزرسانی تیکت
    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: {
        status: "REFERRAL",
        previousAssignedToUserId: ticket.assignedToUserId, // ذخیره کاربر قبلی
        assignedToUserId: assignedToUserId, // کاربر جدید
        referredAt: new Date(),
        referredByUserId: session.user.id,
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
      message: `تیکت با موفقیت به ${targetUser.firstName} ${targetUser.lastName} ارجاع شد`,
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Refer ticket error:", error);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
