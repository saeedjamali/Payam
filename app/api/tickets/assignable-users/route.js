import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

// دریافت کاربران قابل انتخاب برای ارسال تیکت
export async function GET(request) {
  const guard = await ensurePermission(
    ["tickets", "ticket_management"],
    ["read"],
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

    const { searchParams } = new URL(request.url);
    const direction = searchParams.get("direction") || "up"; // up, down, same
    const roleId = searchParams.get("roleId");

    // پیدا کردن سطح فعلی کاربر
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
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
    });

    if (!currentUser || !currentUser.userRoles.length) {
      return NextResponse.json(
        { error: "اطلاعات کاربر یافت نشد" },
        { status: 404 }
      );
    }

    // پیدا کردن سطح و سازمان فعلی کاربر
    const userLevel = currentUser.userRoles[0]?.role?.level?.hierarchy || 1;
    const userOrganization =
      currentUser.userRoles[0]?.organization?.organization;

    if (!userOrganization) {
      return NextResponse.json(
        { error: "سازمان کاربر یافت نشد" },
        { status: 404 }
      );
    }

    let targetLevels = [];
    let targetOrganizationIds = [];

    if (direction === "up") {
      // برای تیکت‌های جدید، فقط یک سطح بالاتر در سازمان بالادستی
      targetLevels = [userLevel + 1];

      // پیدا کردن سازمان‌های بالادستی
      const parentOrgs = [];
      let currentOrg = userOrganization;

      // پیدا کردن تمام سازمان‌های بالادستی
      while (currentOrg?.parentId) {
        const parentOrg = await prisma.organization.findUnique({
          where: { id: currentOrg.parentId },
          include: { level: true },
        });
        if (
          parentOrg &&
          parentOrg.level.hierarchy > userOrganization.level.hierarchy
        ) {
          parentOrgs.push(parentOrg);
          currentOrg = parentOrg;
        } else {
          break;
        }
      }

      targetOrganizationIds = parentOrgs.map((org) => org.id);
    } else if (direction === "down") {
      // برای ارجاع، یک یا دو سطح پایین‌تر
      targetLevels = [userLevel - 1, userLevel - 2];
      targetOrganizationIds = [userOrganization.id]; // همان سازمان
    } else {
      // همان سطح
      targetLevels = [userLevel];
      targetOrganizationIds = [userOrganization.id]; // همان سازمان
    }

    // فیلتر کردن سطوح معتبر
    targetLevels = targetLevels.filter((level) => level > 0 && level <= 7);

    if (targetLevels.length === 0 || targetOrganizationIds.length === 0) {
      return NextResponse.json({ roles: [], users: [] });
    }

    // پیدا کردن کاربران مناسب
    const users = await prisma.user.findMany({
      where: {
        isActive: true,
        id: { not: session.user.id }, // خود کاربر را حذف کن
        userRoles: {
          some: {
            isActive: true,
            role: {
              level: {
                hierarchy: {
                  in: targetLevels,
                },
              },
            },
            organization: {
              organization: {
                id: {
                  in: targetOrganizationIds,
                },
              },
            },
          },
        },
      },
      include: {
        userRoles: {
          where: { isActive: true },
          include: {
            role: { include: { level: true } },
            organization: {
              include: {
                organization: {
                  include: { level: true },
                },
              },
            },
          },
        },
      },
      take: 100,
    });

    // پیدا کردن سازمان‌های مناسب
    const organizations = await prisma.organization.findMany({
      where: {
        isActive: true,
        level: {
          hierarchy: {
            in: targetLevels,
          },
        },
      },
      include: {
        level: true,
        parent: true,
      },
      take: 50,
    });

    // گروه‌بندی کاربران بر اساس سطح
    const usersByLevel = users.reduce((acc, user) => {
      const level = user.userRoles[0]?.role?.level?.hierarchy;
      if (!acc[level]) acc[level] = [];
      acc[level].push({
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        username: user.username,
        email: user.email,
        role: user.userRoles[0]?.role?.name,
        organization: user.userRoles[0]?.organization?.organization?.name,
        level: user.userRoles[0]?.role?.level,
      });
      return acc;
    }, {});

    // گروه‌بندی سازمان‌ها بر اساس سطح
    const orgsByLevel = organizations.reduce((acc, org) => {
      const level = org.level.hierarchy;
      if (!acc[level]) acc[level] = [];
      acc[level].push({
        id: org.id,
        name: org.name,
        code: org.code,
        level: org.level,
        parent: org.parent?.name,
      });
      return acc;
    }, {});

    // اگر roleId داده شده، فقط کاربران با آن نقش را برگردان
    if (roleId) {
      const usersWithRole = await prisma.user.findMany({
        where: {
          userRoles: {
            some: {
              roleId: roleId,
              organization: {
                organization: {
                  id: {
                    in: targetOrganizationIds,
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
              organization: {
                include: { organization: { include: { level: true } } },
              },
            },
          },
        },
      });

      return NextResponse.json({
        users: usersWithRole.map((user) => ({
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          fullName: `${user.firstName} ${user.lastName}`,
        })),
      });
    }

    // اگر roleId نداده شده، نقش‌های سطح بالاتر را برگردان
    const availableRoles = await prisma.role.findMany({
      where: {
        level: {
          hierarchy: {
            in: targetLevels,
          },
        },
      },
      include: {
        level: true,
      },
      orderBy: {
        level: {
          hierarchy: "desc",
        },
      },
    });

    return NextResponse.json({
      roles: availableRoles.map((role) => ({
        id: role.id,
        name: role.name,
        code: role.code,
        level: role.level,
      })),
      usersByLevel,
      orgsByLevel,
      currentUserLevel: userLevel,
      targetLevels,
    });
  } catch (error) {
    console.error("Get assignable users error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت لیست کاربران" },
      { status: 500 }
    );
  }
}
