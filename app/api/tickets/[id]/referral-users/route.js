import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET /api/tickets/[id]/referral-users - دریافت کاربران قابل ارجاع
export async function GET(request, { params }) {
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

    console.log("Session user data:", JSON.stringify(session.user, null, 2));

    if (!params || !params.id) {
      return NextResponse.json(
        { error: "شناسه تیکت معتبر نیست" },
        { status: 400 }
      );
    }

    const { id } = params;

    // ابتدا تیکت را بیابیم
    const ticket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      return NextResponse.json({ error: "تیکت یافت نشد" }, { status: 404 });
    }

    console.log("=== DEBUG REFERRAL ACCESS ===");
    console.log("Ticket ID:", id);
    console.log("Ticket assignedToUserId:", ticket.assignedToUserId);
    console.log("Current user ID:", session.user.id);
    console.log(
      "Are they equal?:",
      ticket.assignedToUserId === session.user.id
    );
    console.log(
      "Type of ticket.assignedToUserId:",
      typeof ticket.assignedToUserId
    );
    console.log("Type of session.user.id:", typeof session.user.id);
    console.log("============================");

    // بررسی دسترسی: فقط کاربری که تیکت به او assign شده می‌تواند ارجاع دهد
    // تبدیل هر دو به string برای مقایسه امن
    console.log(
      "Comparing IDs:",
      String(ticket.assignedToUserId),
      "!==",
      String(session.user.id)
    );
    console.log(
      "Comparison result:",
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

    // دریافت اطلاعات کاربر فعلی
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
            parent: {
              include: {
                level: true,
              },
            },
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

    const currentUserLevel = currentUser.primaryOrganization.level.hierarchy;

    // دریافت نقش‌های هم‌سطح و بالاتر
    const eligibleRoles = await prisma.role.findMany({
      where: {
        level: {
          hierarchy: {
            gte: currentUserLevel, // همان سطح یا بالاتر
          },
        },
        isActive: true,
      },
      include: {
        level: true,
      },
      orderBy: [{ level: { hierarchy: "asc" } }, { name: "asc" }],
    });

    // گروه‌بندی نقش‌ها بر اساس سطح
    const rolesByLevel = {};
    for (const role of eligibleRoles) {
      const levelName = role.level.name;
      if (!rolesByLevel[levelName]) {
        rolesByLevel[levelName] = [];
      }
      rolesByLevel[levelName].push(role);
    }

    // برای هر نقش، دریافت کاربران فعال
    const usersWithRoles = {};
    for (const role of eligibleRoles) {
      const users = await prisma.user.findMany({
        where: {
          isActive: true,
          id: { not: session.user.id }, // حذف خود کاربر
          userRoles: {
            some: {
              roleId: role.id,
              isActive: true,
            },
          },
          // محدود کردن به سازمان مربوطه
          OR: [
            // کاربران در همان سازمان
            { primaryOrganizationId: currentUser.primaryOrganizationId },
            // کاربران در سازمان والد (سطح بالاتر)
            currentUser.primaryOrganization.parent
              ? {
                  primaryOrganizationId:
                    currentUser.primaryOrganization.parent.id,
                }
              : {},
          ].filter(Boolean),
        },
        include: {
          primaryOrganization: {
            include: {
              level: true,
            },
          },
          userRoles: {
            where: {
              roleId: role.id,
              isActive: true,
            },
            include: {
              role: true,
            },
          },
        },
        orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
      });

      if (users.length > 0) {
        usersWithRoles[role.id] = {
          role: role,
          users: users.map((user) => ({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            organizationName: user.primaryOrganization?.name,
            levelName: user.primaryOrganization?.level?.name,
          })),
        };
      }
    }

    return NextResponse.json({
      success: true,
      currentUser: {
        id: currentUser.id,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        organizationName: currentUser.primaryOrganization.name,
        levelName: currentUser.primaryOrganization.level.name,
        hierarchy: currentUserLevel,
      },
      rolesByLevel,
      usersWithRoles,
    });
  } catch (error) {
    console.error("Get referral users error:", error);
    console.error("Stack trace:", error.stack);
    return NextResponse.json(
      {
        error: "خطای سرور",
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
