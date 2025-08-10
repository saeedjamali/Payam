import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(request, { params }) {
  const guard = await ensurePermission(
    ["tickets", "ticket_management"],
    ["write", "edit"]
  );
  if (guard) return guard;

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reason } = await request.json();

    // Check if ticket exists and user has permission to close it
    const ticket = await prisma.ticket.findUnique({
      where: { id: params.id },
      include: {
        sender: true,
        assignedToUser: true,
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "تیکت یافت نشد" }, { status: 404 });
    }

    // Allow closing if user is the sender, assigned user, or has admin role
    const isAdmin = session.user.roles?.some((r) => r.code === "system_admin");
    const canClose =
      isAdmin ||
      ticket.senderId === session.user.id ||
      ticket.assignedToUserId === session.user.id;

    if (!canClose) {
      return NextResponse.json(
        {
          error:
            "فقط ارسال‌کننده، مسئول رسیدگی یا مدیر سیستم می‌تواند تیکت را ببندد",
        },
        { status: 403 }
      );
    }

    // Update ticket status to closed
    const updatedTicket = await prisma.ticket.update({
      where: { id: params.id },
      data: {
        status: "CLOSED",
        closedAt: new Date(),
        lastActivityAt: new Date(),
      },
      include: {
        category: true,
        sender: true,
        assignedToUser: true,
        assignedOrg: true,
      },
    });

    // Add a system message about closing
    if (reason) {
      await prisma.ticketMessage.create({
        data: {
          ticketId: params.id,
          userId: session.user.id,
          body: `تیکت بسته شد. دلیل: ${reason}`,
          isInternal: true,
        },
      });
    }

    return NextResponse.json({ ticket: updatedTicket });
  } catch (error) {
    console.error("Close ticket error:", error);
    return NextResponse.json({ error: "خطا در بستن تیکت" }, { status: 500 });
  }
}
