import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

// اضافه کردن پاسخ تیکت به پایگاه دانش
export async function POST(request, { params }) {
  const guard = await ensurePermission(["knowledge_base"], ["write"], request);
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

    const { messageId, title, tags = [], customContent } = await request.json();

    if (!messageId && !customContent) {
      return NextResponse.json(
        { error: "شناسه پیام یا محتوای سفارشی الزامی است" },
        { status: 400 }
      );
    }

    // بررسی دسترسی به تیکت
    const ticket = await prisma.ticket.findUnique({
      where: { id: params.id },
      include: {
        category: true,
        messages: {
          where: messageId ? { id: messageId } : undefined,
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                username: true,
              },
            },
          },
        },
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "تیکت یافت نشد" }, { status: 404 });
    }

    // بررسی دسترسی - استفاده از token به جای session
    const user = token; // token has complete user info
    const isAdmin = user?.roles?.some((r) => r.code === "system_admin");
    const hasTicketReportRole = user?.roles?.some(
      (r) => r.code === "ticket_report" || r.code === "ticket_report_province"
    );
    const isCreator = ticket.creatorId === user.id;
    const isAssigned = ticket.assignedToUserId === user.id;
    const isReferrer = ticket.referredByUserId === user.id;

    let hasReportAccess = false;
    if (hasTicketReportRole && !isAdmin) {
      try {
        const userTicketReportRoles = await prisma.userRole.findMany({
          where: {
            userId: user.id,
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
          const userReportOrgIds = userTicketReportRoles
            .filter((ur) => ur.organization?.organization)
            .map((ur) => ur.organization.organization.id);

          const allOrgs = await prisma.organization.findMany({
            include: { level: true },
          });

          function findDescendants(parentOrgIds, allOrganizations) {
            const descendants = [];
            const directChildren = allOrganizations.filter(
              (org) => org.parentId && parentOrgIds.includes(org.parentId)
            );
            for (const child of directChildren) {
              descendants.push(child.id);
              descendants.push(
                ...findDescendants([child.id], allOrganizations)
              );
            }
            return descendants;
          }

          const accessibleOrgIds = [...userReportOrgIds];
          const descendantOrgIds = findDescendants(userReportOrgIds, allOrgs);
          accessibleOrgIds.push(...descendantOrgIds);

          for (const userReportRole of userTicketReportRoles) {
            if (userReportRole.organization?.organization?.level) {
              const roleLevel =
                userReportRole.organization.organization.level.hierarchy;
              const sameLevelOrLowerOrgs = allOrgs.filter(
                (org) =>
                  org.level.hierarchy >= roleLevel &&
                  !accessibleOrgIds.includes(org.id)
              );
              accessibleOrgIds.push(
                ...sameLevelOrLowerOrgs.map((org) => org.id)
              );
            }
          }

          const uniqueAccessibleOrgIds = [...new Set(accessibleOrgIds)];

          const ticketCreator = await prisma.user.findUnique({
            where: { id: ticket.creatorId },
            include: { userOrganizations: true },
          });
          const ticketAssignedUser = ticket.assignedToUserId
            ? await prisma.user.findUnique({
                where: { id: ticket.assignedToUserId },
                include: { userOrganizations: true },
              })
            : null;

          const creatorOrgIds =
            ticketCreator?.userOrganizations?.map((uo) => uo.organizationId) ||
            [];
          const assignedUserOrgIds =
            ticketAssignedUser?.userOrganizations?.map(
              (uo) => uo.organizationId
            ) || [];

          hasReportAccess =
            (ticket.assignedOrgId &&
              uniqueAccessibleOrgIds.includes(ticket.assignedOrgId)) ||
            creatorOrgIds.some((orgId) =>
              uniqueAccessibleOrgIds.includes(orgId)
            ) ||
            assignedUserOrgIds.some((orgId) =>
              uniqueAccessibleOrgIds.includes(orgId)
            );
        }
      } catch (error) {
        console.error("Error checking ticket_report access:", error);
      }
    }

    const hasTicketAccess =
      isAdmin || isCreator || isAssigned || isReferrer || hasReportAccess;

    if (!hasTicketAccess) {
      return NextResponse.json(
        { error: "شما دسترسی به این تیکت ندارید" },
        { status: 403 }
      );
    }

    // دسترسی پایگاه دانش قبلاً توسط ensurePermission بررسی شده
    // اگر کد تا اینجا رسیده، یعنی کاربر دسترسی knowledge_base:write دارد

    let content = customContent;
    let sourceMessage = null;

    if (messageId && !customContent) {
      sourceMessage = ticket.messages.find((m) => m.id === messageId);
      if (!sourceMessage) {
        return NextResponse.json({ error: "پیام یافت نشد" }, { status: 404 });
      }
      content = sourceMessage.body;
    }

    // ایجاد ورودی پایگاه دانش
    const entry = await prisma.knowledgeBaseEntry.create({
      data: {
        title: title || `راه‌حل ${ticket.title}`,
        content,
        categoryId: ticket.categoryId,
        authorId: user.id,
        sourceTicketId: ticket.id,
        sourceMessageId: messageId || null,
        tags: [...tags, ticket.category?.code || "general", "solution"].filter(
          Boolean
        ),
        isApproved: false, // نیاز به تایید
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
      },
    });

    return NextResponse.json({
      success: true,
      entry,
      message: "پاسخ با موفقیت به پایگاه دانش اضافه شد و در انتظار تایید است",
    });
  } catch (error) {
    console.error("Add to knowledge base error:", error);
    return NextResponse.json(
      { error: "خطا در اضافه کردن به پایگاه دانش" },
      { status: 500 }
    );
  }
}
