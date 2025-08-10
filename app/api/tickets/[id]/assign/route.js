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

    const { toRoleId, toOrganizationId, note } = await request.json();

    if (!toRoleId && !toOrganizationId) {
      return NextResponse.json(
        { error: "باید حداقل نقش یا سازمان مقصد مشخص شود" },
        { status: 400 }
      );
    }

    // Get current user's role and organization info
    const currentUserRole = session.user.roles?.[0];
    if (!currentUserRole) {
      return NextResponse.json(
        { error: "اطلاعات نقش کاربر یافت نشد" },
        { status: 400 }
      );
    }

    // Validate that user can only refer to same-level roles
    if (toRoleId) {
      const targetRole = await prisma.role.findUnique({
        where: { id: toRoleId },
        include: { level: true },
      });

      if (!targetRole) {
        return NextResponse.json(
          { error: "نقش مقصد یافت نشد" },
          { status: 404 }
        );
      }

      // Check if target role is at the same level
      if (targetRole.level.hierarchy !== currentUserRole.level.hierarchy) {
        return NextResponse.json(
          { error: "فقط می‌توانید به نقش‌های هم‌سطح خود ارجاع دهید" },
          { status: 403 }
        );
      }
    }

    // Create assignment record
    const assignment = await prisma.ticketAssignment.create({
      data: {
        ticketId: params.id,
        fromRoleId: currentUserRole.id,
        toRoleId: toRoleId || null,
        fromOrganizationId: currentUserRole.organization?.id || null,
        toOrganizationId: toOrganizationId || null,
        note: note || null,
      },
    });

    // Update ticket assignment
    const updateData = {};
    if (toRoleId) {
      // Find a user with the target role in the same or target organization
      const targetUser = await prisma.user.findFirst({
        where: {
          userRoles: {
            some: {
              roleId: toRoleId,
              isActive: true,
              ...(toOrganizationId && {
                organization: {
                  organizationId: toOrganizationId,
                },
              }),
            },
          },
          isActive: true,
        },
      });

      if (targetUser) {
        updateData.assignedToUserId = targetUser.id;
      }
    }

    if (toOrganizationId) {
      updateData.assignedOrgId = toOrganizationId;
    }

    updateData.lastActivityAt = new Date();

    const updatedTicket = await prisma.ticket.update({
      where: { id: params.id },
      data: updateData,
      include: {
        category: true,
        sender: true,
        assignedToUser: true,
        assignedOrg: true,
        assignments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({
      ticket: updatedTicket,
      assignment,
    });
  } catch (error) {
    console.error("Assign ticket error:", error);
    return NextResponse.json({ error: "خطا در ارجاع تیکت" }, { status: 500 });
  }
}
