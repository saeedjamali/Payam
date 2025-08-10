import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// Helper function to check if an organization is under user's hierarchy
async function isOrgUnderHierarchy(orgId, userOrgIds) {
  if (userOrgIds.includes(orgId)) return true;

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { parentId: true },
  });

  if (!org?.parentId) return false;

  return await isOrgUnderHierarchy(org.parentId, userOrgIds);
}

// List tickets with search/filter/pagination
export async function GET(request) {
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

  const isAdmin = session?.user?.roles?.some((r) => r.code === "system_admin");
  const hasTicketReportRole = session?.user?.roles?.some(
    (r) => r.code === "ticket_report" || r.code === "ticket_report_province"
  );

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";
  const priority = searchParams.get("priority") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const pageSize = parseInt(searchParams.get("pageSize") || "10", 10);
  const skip = (page - 1) * pageSize;

  let accessConditions = [];

  if (isAdmin) {
    // Admin can see all tickets
    accessConditions = [];
  } else if (hasTicketReportRole) {
    // Users with ticket_report role can see tickets from their organization and lower levels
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

        // Get all organizations with their hierarchy information
        const allOrgs = await prisma.organization.findMany({
          include: { level: true },
        });

        console.log("User ticket_report role organizations:", userReportOrgIds);

        // Find organizations at same level or lower (more inclusive approach)
        const accessibleOrgIds = [...userReportOrgIds];

        // Helper function to find all descendants of given organizations
        function findDescendants(parentOrgIds, allOrganizations) {
          const descendants = [];
          const directChildren = allOrganizations.filter(
            (org) => org.parentId && parentOrgIds.includes(org.parentId)
          );

          for (const child of directChildren) {
            descendants.push(child.id);
            // Recursively find children of this child
            descendants.push(...findDescendants([child.id], allOrganizations));
          }

          return descendants;
        }

        // Add all descendant organizations for each ticket_report organization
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

        // Remove duplicates
        const uniqueAccessibleOrgIds = [...new Set(accessibleOrgIds)];

        console.log("User ticket_report organizations:", userReportOrgIds);
        console.log(
          "All accessible organizations (including descendants):",
          uniqueAccessibleOrgIds
        );

        accessConditions = [
          {
            OR: [
              { creatorId: session.user.id }, // User's own tickets
              { assignedToUserId: session.user.id }, // Assigned to user
              { referredByUserId: session.user.id }, // Referred by user
              { assignedOrgId: { in: uniqueAccessibleOrgIds } }, // Tickets assigned to accessible organizations
              {
                // Tickets where creator belongs to accessible organizations
                creator: {
                  userOrganizations: {
                    some: {
                      organizationId: { in: uniqueAccessibleOrgIds },
                    },
                  },
                },
              },
              {
                // Tickets where assigned user belongs to accessible organizations
                assignedToUser: {
                  userOrganizations: {
                    some: {
                      organizationId: { in: uniqueAccessibleOrgIds },
                    },
                  },
                },
              },
            ],
          },
        ];
      } else {
        // Fallback to basic user access if no organization found
        accessConditions = [
          {
            OR: [
              { creatorId: session.user.id },
              { assignedToUserId: session.user.id },
              { referredByUserId: session.user.id },
            ],
          },
        ];
      }
    } catch (error) {
      console.error(
        "Error determining ticket access for ticket_report role:",
        error
      );
      // Fallback to basic access
      accessConditions = [
        {
          OR: [
            { creatorId: session.user.id },
            { assignedToUserId: session.user.id },
            { referredByUserId: session.user.id },
          ],
        },
      ];
    }
  } else {
    // Regular users can only see their own tickets
    accessConditions = [
      {
        OR: [
          { creatorId: session.user.id }, // شروع‌کننده می‌تواند تیکت خودش را ببیند
          { assignedToUserId: session.user.id }, // دریافت‌کننده می‌تواند تیکت را ببیند
          { referredByUserId: session.user.id }, // کسی که ارجاع داده می‌تواند تیکت را ببیند
        ],
      },
    ];
  }

  const where = {
    AND: [
      ...accessConditions,
      ...(q
        ? [
            {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
                { personnelCode: { contains: q, mode: "insensitive" } },
                { regionCode: { contains: q, mode: "insensitive" } },
              ],
            },
          ]
        : []),
    ],
  };
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (categoryId) where.categoryId = categoryId;

  const [total, tickets] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.findMany({
      where,
      include: {
        category: true,
        creator: true,
        sender: true,
        assignedToUser: true,
        assignedOrg: { include: { level: true } },
        attachments: true,
        messages: {
          include: {
            user: true,
            attachments: true,
          },
          orderBy: { createdAt: "asc" },
          take: 1, // Just get the first message for preview
        },
        _count: {
          select: {
            messages: true,
          },
        },
      },
      orderBy: { lastActivityAt: "desc" },
      skip,
      take: pageSize,
    }),
  ]);
  // Add statistics for ticket_report role users
  let statistics = null;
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

        // Get statistics for accessible organizations
        const statsByStatus = await prisma.ticket.groupBy({
          by: ["status"],
          where: {
            OR: [
              { assignedOrgId: { in: uniqueAccessibleOrgIds } }, // Tickets assigned to accessible organizations
              {
                creator: {
                  userOrganizations: {
                    some: {
                      organizationId: { in: uniqueAccessibleOrgIds },
                    },
                  },
                },
              },
              {
                assignedToUser: {
                  userOrganizations: {
                    some: {
                      organizationId: { in: uniqueAccessibleOrgIds },
                    },
                  },
                },
              },
            ],
          },
          _count: {
            id: true,
          },
        });

        const statsByPriority = await prisma.ticket.groupBy({
          by: ["priority"],
          where: {
            OR: [
              { assignedOrgId: { in: uniqueAccessibleOrgIds } }, // Tickets assigned to accessible organizations
              {
                creator: {
                  userOrganizations: {
                    some: {
                      organizationId: { in: uniqueAccessibleOrgIds },
                    },
                  },
                },
              },
              {
                assignedToUser: {
                  userOrganizations: {
                    some: {
                      organizationId: { in: uniqueAccessibleOrgIds },
                    },
                  },
                },
              },
            ],
          },
          _count: {
            id: true,
          },
        });

        statistics = {
          byStatus: statsByStatus.reduce((acc, item) => {
            acc[item.status] = item._count.id;
            return acc;
          }, {}),
          byPriority: statsByPriority.reduce((acc, item) => {
            acc[item.priority] = item._count.id;
            return acc;
          }, {}),
          accessibleOrganizations: uniqueAccessibleOrgIds.length,
        };
      }
    } catch (error) {
      console.error("Error generating ticket statistics:", error);
    }
  }

  return NextResponse.json({
    tickets,
    total,
    page,
    pageSize,
    q,
    status,
    priority,
    categoryId,
    statistics,
  });
}

// Create ticket
export async function POST(request) {
  const guard = await ensurePermission(
    ["tickets", "ticket_management"],
    ["write", "edit"],
    request
  );
  if (guard) return guard;
  try {
    const body = await request.json();
    const {
      title,
      description,
      categoryId,
      personnelCode,
      organizationCode,

      priority,
      type,
      assignedToUserId,
      assignedOrgId,
      attachments,
    } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: "عنوان و شرح الزامی است" },
        { status: 400 }
      );
    }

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

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // اگر دریافت‌کننده مشخص نشده، باید بر اساس سطح کاربر تعیین شود
    if (!assignedToUserId && !assignedOrgId) {
      return NextResponse.json(
        { error: "دریافت‌کننده تیکت باید مشخص شود" },
        { status: 400 }
      );
    }

    const created = await prisma.ticket.create({
      data: {
        title,
        description,
        categoryId: categoryId || null,
        personnelCode: personnelCode || null,
        regionCode: organizationCode || null,
        priority: priority || "NORMAL",
        type: type || "PUBLIC",
        assignedToUserId: assignedToUserId || null,
        assignedOrgId: assignedOrgId || null,
        creatorId: session.user.id,
        senderId: session.user.id,
        lastActivityAt: new Date(),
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
        category: true,
        sender: true,
        assignedToUser: true,
        assignedOrg: true,
        attachments: true,
      },
    });

    return NextResponse.json({ ticket: created });
  } catch (e) {
    console.error("Create ticket error:", e);
    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}
