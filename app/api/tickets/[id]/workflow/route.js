import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

// تغییر وضعیت تیکت
export async function PATCH(request, { params }) {
  const guard = await ensurePermission(
    ["tickets", "ticket_management"],
    ["write", "edit"],
    request
  );
  if (guard) return guard;

  try {
    // Get complete session data like ensurePermission does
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

    const { action, reason, assignToUserId, assignToOrgId } =
      await request.json();
    const ticketId = params.id;

    // دریافت تیکت فعلی
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        creator: {
          include: {
            userRoles: { include: { role: { include: { level: true } } } },
          },
        },
        sender: {
          include: {
            userRoles: { include: { role: { include: { level: true } } } },
          },
        },
        assignedToUser: {
          include: {
            userRoles: { include: { role: { include: { level: true } } } },
          },
        },
        assignedOrg: { include: { level: true } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "تیکت یافت نشد" }, { status: 404 });
    }

    const userId = session.user.id;
    let updateData = { lastActivityAt: new Date() };
    let statusMessage = "";

    switch (action) {
      case "open":
        // فقط دریافت‌کننده می‌تواند تیکت را باز کند
        if (ticket.assignedToUserId !== userId) {
          return NextResponse.json(
            { error: "فقط دریافت‌کننده می‌تواند تیکت را باز کند" },
            { status: 403 }
          );
        }
        if (ticket.status !== "NEW") {
          return NextResponse.json(
            { error: "فقط تیکت‌های جدید قابل باز کردن هستند" },
            { status: 400 }
          );
        }
        updateData = {
          ...updateData,
          status: "OPEN",
          openedAt: new Date(),
          openedByUserId: userId,
        };
        statusMessage = "تیکت باز شد";
        break;

      case "progress":
        // تیکت وارد مرحله در حال انجام می‌شود
        if (!["OPEN", "ON_HOLD"].includes(ticket.status)) {
          return NextResponse.json(
            { error: "تیکت در وضعیت مناسبی برای شروع کار نیست" },
            { status: 400 }
          );
        }
        updateData = {
          ...updateData,
          status: "IN_PROGRESS",
        };
        statusMessage = "تیکت وارد مرحله انجام شد";
        break;

      case "hold":
        // فقط دریافت‌کننده (به جز شروع‌کننده) می‌تواند تیکت را در انتظار قرار دهد
        if (ticket.assignedToUserId !== userId) {
          return NextResponse.json(
            { error: "فقط دریافت‌کننده می‌تواند تیکت را در انتظار قرار دهد" },
            { status: 403 }
          );
        }
        if (ticket.creatorId === userId) {
          return NextResponse.json(
            { error: "شروع‌کننده تیکت نمی‌تواند آن را در انتظار قرار دهد" },
            { status: 403 }
          );
        }
        if (!["OPEN", "IN_PROGRESS"].includes(ticket.status)) {
          return NextResponse.json(
            { error: "تیکت در وضعیت مناسبی برای انتظار نیست" },
            { status: 400 }
          );
        }
        updateData = {
          ...updateData,
          status: "ON_HOLD",
        };
        statusMessage = `تیکت در انتظار قرار گرفت${
          reason ? ` - دلیل: ${reason}` : ""
        }`;
        break;

      case "resolve":
        // فقط شروع‌کننده می‌تواند تیکت را حل شده اعلام کند
        if (ticket.creatorId !== userId) {
          return NextResponse.json(
            { error: "فقط شروع‌کننده تیکت می‌تواند آن را حل شده اعلام کند" },
            { status: 403 }
          );
        }
        if (!["IN_PROGRESS"].includes(ticket.status)) {
          return NextResponse.json(
            {
              error:
                "تیکت باید در حال انجام باشد تا بتوان آن را حل شده اعلام کرد",
            },
            { status: 400 }
          );
        }
        updateData = {
          ...updateData,
          status: "RESOLVED",
          resolvedAt: new Date(),
          resolvedByUserId: userId,
        };
        statusMessage = "تیکت حل شد";
        break;

      case "close":
        // فقط دریافت‌کننده می‌تواند تیکت را ببندد
        if (ticket.assignedToUserId !== userId) {
          return NextResponse.json(
            { error: "فقط دریافت‌کننده می‌تواند تیکت را ببندد" },
            { status: 403 }
          );
        }
        // شرط ایجادکننده نباشد و 3 روز از آخرین فعالیت گذشته باشد
        if (ticket.creatorId === userId) {
          return NextResponse.json(
            { error: "ایجادکننده نمی‌تواند تیکت را ببندد" },
            { status: 403 }
          );
        }
        if (ticket.status !== "IN_PROGRESS") {
          return NextResponse.json(
            { error: "فقط تیکت‌های در حال انجام قابل بستن هستند" },
            { status: 400 }
          );
        }

        // بررسی گذشت 3 روز از آخرین فعالیت
        const lastActivity = new Date(ticket.lastActivityAt);
        const now = new Date();
        const diffInDays = (now - lastActivity) / (1000 * 60 * 60 * 24);

        if (diffInDays < 3) {
          return NextResponse.json(
            {
              error:
                "امکان بستن تیکت فقط بعد از گذشت 3 روز از آخرین فعالیت وجود دارد",
            },
            { status: 400 }
          );
        }

        updateData = {
          ...updateData,
          status: "CLOSED",
          closedAt: new Date(),
        };
        statusMessage = `تیکت بعد از ${Math.floor(
          diffInDays
        )} روز عدم فعالیت بسته شد${reason ? ` - دلیل: ${reason}` : ""}`;
        break;

      case "reopen":
        // بازگشایی تیکت‌های CANCELLED توسط ایجادکننده یا تیکت‌های CLOSED توسط دریافت‌کننده
        if (ticket.status === "CANCELLED") {
          // فقط ایجادکننده می‌تواند تیکت لغو شده را بازگشایی کند
          if (ticket.creatorId !== userId) {
            return NextResponse.json(
              { error: "فقط ایجادکننده می‌تواند تیکت لغو شده را بازگشایی کند" },
              { status: 403 }
            );
          }
          updateData = {
            ...updateData,
            status: "NEW",
            reopenedAt: new Date(),
            reopenedByUserId: userId,
          };
          statusMessage = `تیکت بازگشایی شد و به وضعیت جدید تبدیل شد${
            reason ? ` - دلیل: ${reason}` : ""
          }`;
        } else if (ticket.status === "CLOSED") {
          // فقط دریافت‌کننده می‌تواند تیکت بسته را بازگشایی کند
          if (ticket.assignedToUserId !== userId) {
            return NextResponse.json(
              { error: "فقط دریافت‌کننده می‌تواند تیکت بسته را بازگشایی کند" },
              { status: 403 }
            );
          }
          updateData = {
            ...updateData,
            status: "REOPENED",
            reopenedAt: new Date(),
            reopenedByUserId: userId,
          };
          statusMessage = `تیکت بازگشایی شد${
            reason ? ` - دلیل: ${reason}` : ""
          }`;
        } else {
          return NextResponse.json(
            { error: "فقط تیکت‌های لغو شده یا بسته قابل بازگشایی هستند" },
            { status: 400 }
          );
        }
        break;

      case "cancel":
        // فقط ایجادکننده می‌تواند تیکت را لغو کند و فقط در وضعیت OPEN
        if (ticket.creatorId !== userId) {
          return NextResponse.json(
            { error: "فقط ایجادکننده می‌تواند تیکت را لغو کند" },
            { status: 403 }
          );
        }
        if (ticket.status !== "OPEN") {
          return NextResponse.json(
            { error: "فقط تیکت‌های با وضعیت باز قابل لغو هستند" },
            { status: 400 }
          );
        }
        updateData = {
          ...updateData,
          status: "CANCELLED",
          cancelledAt: new Date(),
          cancelledByUserId: userId,
        };
        statusMessage = `تیکت لغو شد${reason ? ` - دلیل: ${reason}` : ""}`;
        break;

      case "assign":
        // ارجاع تیکت
        if (!["IN_PROGRESS", "OPEN", "ON_HOLD"].includes(ticket.status)) {
          return NextResponse.json(
            { error: "تیکت در وضعیت مناسبی برای ارجاع نیست" },
            { status: 400 }
          );
        }

        if (assignToUserId) {
          updateData.assignedToUserId = assignToUserId;
        }
        if (assignToOrgId) {
          updateData.assignedOrgId = assignToOrgId;
        }

        statusMessage = "تیکت ارجاع داده شد";

        // ثبت تاریخچه ارجاع
        await prisma.ticketAssignment.create({
          data: {
            ticketId: ticketId,
            fromUserId: userId,
            toUserId: assignToUserId,
            toOrganizationId: assignToOrgId,
            reason: reason || "ارجاع تیکت",
          },
        });
        break;

      default:
        return NextResponse.json({ error: "عملیات نامعتبر" }, { status: 400 });
    }

    // به‌روزرسانی تیکت
    const updatedTicket = await prisma.ticket.update({
      where: { id: ticketId },
      data: updateData,
      include: {
        sender: true,
        assignedToUser: true,
        assignedOrg: { include: { level: true } },
        category: true,
      },
    });

    // اضافه کردن پیام سیستمی
    await prisma.ticketMessage.create({
      data: {
        ticketId: ticketId,
        userId: userId,
        body: statusMessage,
        isInternal: true, // پیام سیستمی داخلی باشد
      },
    });

    return NextResponse.json({
      success: true,
      ticket: updatedTicket,
      message: statusMessage,
    });
  } catch (error) {
    console.error("Workflow error:", error);
    return NextResponse.json(
      { error: "خطا در تغییر وضعیت تیکت" },
      { status: 500 }
    );
  }
}

// دریافت کاربران قابل ارجاع
export async function GET(request, { params }) {
  const guard = await ensurePermission(
    ["tickets", "ticket_management"],
    ["read"],
    request
  );
  if (guard) return guard;

  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    const direction = searchParams.get("direction") || "up"; // up, down, same

    const ticket = await prisma.ticket.findUnique({
      where: { id: params.id },
      include: {
        sender: {
          include: {
            userRoles: {
              include: {
                role: { include: { level: true } },
                organization: {
                  include: { organization: { include: { level: true } } },
                },
              },
            },
          },
        },
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "تیکت یافت نشد" }, { status: 404 });
    }

    // پیدا کردن سطح فعلی کاربر ارسال‌کننده
    const senderLevel = ticket.sender.userRoles[0]?.role?.level?.hierarchy || 1;

    let targetLevels = [];
    if (direction === "up") {
      targetLevels = [senderLevel + 1, senderLevel + 2]; // سطوح بالاتر
    } else if (direction === "down") {
      targetLevels = [senderLevel - 1, senderLevel - 2]; // سطوح پایین‌تر
    } else {
      targetLevels = [senderLevel]; // همان سطح
    }

    // پیدا کردن کاربران مناسب
    const users = await prisma.user.findMany({
      where: {
        isActive: true,
        userRoles: {
          some: {
            isActive: true,
            role: {
              level: {
                hierarchy: {
                  in: targetLevels.filter((level) => level > 0),
                },
              },
            },
          },
        },
      },
      include: {
        userRoles: {
          include: {
            role: { include: { level: true } },
            organization: { include: { organization: true } },
          },
        },
      },
      take: 50,
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Get assignable users error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت لیست کاربران" },
      { status: 500 }
    );
  }
}
