import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(request, { params }) {
  const guard = await ensurePermission(
    ["tickets", "ticket_management"],
    ["read"],
    request
  );
  if (guard) return guard;

  // Get current user session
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

  const ticket = await prisma.ticket.findUnique({
    where: { id: params.id },
    include: {
      category: {
        include: {
          parent: true,
        },
      },
      creator: true,
      sender: true,
      assignedToUser: true,
      openedByUser: true,
      resolvedByUser: true,
      cancelledByUser: true,
      reopenedByUser: true,
      referredByUser: true,
      previousAssignedToUser: true,
      assignedOrg: {
        include: {
          level: true,
        },
      },
      messages: {
        include: {
          user: true,
          attachments: true,
          knowledgeEntries: {
            select: {
              id: true,
              title: true,
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
      attachments: true,
      assignments: {
        include: {
          fromRole: true,
          toRole: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!ticket)
    return NextResponse.json({ error: "تیکت یافت نشد" }, { status: 404 });

  // بررسی دسترسی - شروع‌کننده، دریافت‌کننده، ارجاع‌دهنده و کاربران با نقش ticket_report
  const isAdmin = session?.user?.roles?.some((r) => r.code === "system_admin");
  const hasTicketReportRole = session?.user?.roles?.some(
    (r) => r.code === "ticket_report" || r.code === "ticket_report_province"
  );
  const isCreator = ticket.creatorId === session.user.id;
  const isAssigned = ticket.assignedToUserId === session.user.id;
  const isReferrer = ticket.referredByUserId === session.user.id;

  // بررسی دسترسی برای کاربران با نقش ticket_report
  let hasReportAccess = false;
  if (hasTicketReportRole && !isAdmin) {
    try {
      // Get user roles with ticket_report and their organizations
      const userTicketReportRoles = await prisma.userRole.findMany({
        where: {
          userId: session.user.id,
          role: {
            code: { in: ["ticket_report", "ticket_report_province"] },
          },
          isActive: true,
        },
        include: {
          organization: {
            include: {
              organization: {
                include: { level: true },
              },
            },
          },
        },
      });

      if (userTicketReportRoles.length > 0) {
        // Get organization IDs where user has ticket_report role
        const userReportOrgIds = userTicketReportRoles
          .filter((ur) => ur.organization?.organization)
          .map((ur) => ur.organization.organization.id);

        // Check if ticket creator or assigned user belongs to accessible organizations
        const ticketCreator = await prisma.user.findUnique({
          where: { id: ticket.creatorId },
          include: {
            userOrganizations: {
              include: { organization: { include: { level: true } } },
            },
          },
        });

        const ticketAssignedUser = ticket.assignedToUserId
          ? await prisma.user.findUnique({
              where: { id: ticket.assignedToUserId },
              include: {
                userOrganizations: {
                  include: { organization: { include: { level: true } } },
                },
              },
            })
          : null;

        // Helper function to check hierarchy
        async function isOrgUnderHierarchy(orgId, userOrgIds) {
          if (userOrgIds.includes(orgId)) return true;

          const org = await prisma.organization.findUnique({
            where: { id: orgId },
            select: { parentId: true },
          });

          if (!org?.parentId) return false;

          return await isOrgUnderHierarchy(org.parentId, userOrgIds);
        }

        // Get all organizations for descendant calculation
        const allOrgs = await prisma.organization.findMany({
          include: { level: true },
        });

        // Helper function to find all descendants
        function findDescendants(parentOrgIds, allOrganizations) {
          const descendants = [];
          const directChildren = allOrganizations.filter(
            (org) => org.parentId && parentOrgIds.includes(org.parentId)
          );

          for (const child of directChildren) {
            descendants.push(child.id);
            descendants.push(...findDescendants([child.id], allOrganizations));
          }

          return descendants;
        }

        // Get all accessible organizations (user's + descendants + same level or lower)
        const accessibleOrgIds = [...userReportOrgIds];
        const descendantOrgIds = findDescendants(userReportOrgIds, allOrgs);
        accessibleOrgIds.push(...descendantOrgIds);

        // Also add organizations at the same level based on the role's level permissions
        for (const userReportRole of userTicketReportRoles) {
          if (userReportRole.organization?.organization?.level) {
            const roleLevel =
              userReportRole.organization.organization.level.hierarchy;
            // Add all organizations at the same level or lower
            const sameLevelOrLowerOrgs = allOrgs.filter(
              (org) =>
                org.level.hierarchy >= roleLevel &&
                !accessibleOrgIds.includes(org.id)
            );
            accessibleOrgIds.push(...sameLevelOrLowerOrgs.map((org) => org.id));
          }
        }

        const uniqueAccessibleOrgIds = [...new Set(accessibleOrgIds)];

        console.log("Ticket detail access check:");
        console.log("User ticket_report organizations:", userReportOrgIds);
        console.log("All accessible organizations:", uniqueAccessibleOrgIds);

        // Check if ticket creator, assigned user, or assigned organization belongs to accessible organizations
        const creatorOrgIds =
          ticketCreator?.userOrganizations?.map((uo) => uo.organizationId) ||
          [];
        const assignedUserOrgIds =
          ticketAssignedUser?.userOrganizations?.map(
            (uo) => uo.organizationId
          ) || [];

        hasReportAccess =
          // Check if ticket is assigned to accessible organization
          (ticket.assignedOrgId &&
            uniqueAccessibleOrgIds.includes(ticket.assignedOrgId)) ||
          // Check if creator belongs to accessible organizations
          creatorOrgIds.some((orgId) =>
            uniqueAccessibleOrgIds.includes(orgId)
          ) ||
          // Check if assigned user belongs to accessible organizations
          assignedUserOrgIds.some((orgId) =>
            uniqueAccessibleOrgIds.includes(orgId)
          );
      }
    } catch (error) {
      console.error("Error checking ticket_report access:", error);
    }
  }

  if (
    !isAdmin &&
    !isCreator &&
    !isAssigned &&
    !isReferrer &&
    !hasReportAccess
  ) {
    return NextResponse.json(
      { error: "عدم دسترسی به این تیکت" },
      { status: 403 }
    );
  }

  // اگر تیکت وضعیت NEW دارد، به OPEN تغییر دهید
  if (ticket.status === "NEW") {
    if (session?.user?.id) {
      await prisma.ticket.update({
        where: { id: params.id },
        data: {
          status: "OPEN",
          openedAt: new Date(),
          openedByUserId: session.user.id,
        },
      });

      // Update ticket object for response
      ticket.status = "OPEN";
      ticket.openedAt = new Date();
      ticket.openedByUserId = session.user.id;
    }
  }

  return NextResponse.json({ ticket });
}

export async function PATCH(request, { params }) {
  const guard = await ensurePermission(
    ["tickets", "ticket_management"],
    ["edit", "write"],
    request
  );
  if (guard) return guard;

  try {
    const body = await request.json();
    const {
      status,
      assignedToUserId,
      assignedOrgId,
      priority,
      type,
      categoryId,
      title,
      description,

      personnelCode,
      organizationCode,
    } = body;

    const updateData = {
      status: status ?? undefined,
      assignedToUserId:
        assignedToUserId === "" ? null : assignedToUserId ?? undefined,
      assignedOrgId: assignedOrgId === "" ? null : assignedOrgId ?? undefined,
      priority: priority ?? undefined,
      type: type ?? undefined,
      categoryId: categoryId === "" ? null : categoryId ?? undefined,
      title: title ?? undefined,
      description: description ?? undefined,
      personnelCode: personnelCode ?? undefined,
      regionCode: organizationCode ?? undefined,
      lastActivityAt: new Date(),
    };

    // Set close date if status is being changed to CLOSED
    if (status === "CLOSED") {
      updateData.closedAt = new Date();
    } else if (status && status !== "CLOSED") {
      updateData.closedAt = null;
    }

    // Set response date if first time responding
    if (status === "PENDING" || status === "IN_PROGRESS") {
      const currentTicket = await prisma.ticket.findUnique({
        where: { id: params.id },
        select: { respondedAt: true },
      });
      if (!currentTicket?.respondedAt) {
        updateData.respondedAt = new Date();
      }
    }

    const updated = await prisma.ticket.update({
      where: { id: params.id },
      data: updateData,
      include: {
        category: true,
        sender: true,
        assignedToUser: true,
        assignedOrg: true,
        attachments: true,
      },
    });

    return NextResponse.json({ ticket: updated });
  } catch (error) {
    console.error("Update ticket error:", error);
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی تیکت" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const guard = await ensurePermission(
    ["tickets", "ticket_management"],
    ["delete"]
  );
  if (guard) return guard;
  await prisma.ticket.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
