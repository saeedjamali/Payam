import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { ensurePermission } from "@/lib/auth";

export async function GET(request) {
  console.log("=== DEBUG GET /api/users ===");
  const guard = await ensurePermission("user_management", ["read"], request);
  if (guard) {
    console.log("GET users - Permission denied");
    return guard;
  }
  console.log("GET users - Permission granted");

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

  const isAdmin = session?.user?.roles?.some((r) => r.code === "system_admin");
  console.log("isAdmin in users API:", isAdmin);

  let orgFilterIds = null;
  if (!isAdmin) {
    console.log("Not admin - building org filter...");
    // Build allowed organization ids based on permissions
    const perms =
      session.user.permissions?.filter(
        (p) => p.resource === "user_management"
      ) || [];
    const allOrgs = await prisma.organization.findMany({
      include: { level: true },
    });
    const childrenByParent = {};
    for (const org of allOrgs) {
      if (org.parentId) {
        childrenByParent[org.parentId] = childrenByParent[org.parentId] || [];
        childrenByParent[org.parentId].push(org.id);
      }
    }

    const collectDescendants = (rootId, acc) => {
      const stack = [rootId];
      while (stack.length) {
        const current = stack.pop();
        if (acc.has(current)) continue;
        acc.add(current);
        const children = childrenByParent[current] || [];
        for (const child of children) stack.push(child);
      }
    };

    const allowed = new Set();
    for (const p of perms) {
      if (p.organization) {
        collectDescendants(p.organization, allowed);
      } else {
        // No anchor org: allow all orgs up to user's level and below (numerically smaller or equal)
        for (const org of allOrgs) {
          if (!org.level) continue;
          if (org.level.hierarchy <= p.level) allowed.add(org.id);
        }
      }
    }
    orgFilterIds = Array.from(allowed);
  }

  const whereClause = {};
  console.log("orgFilterIds:", orgFilterIds);
  if (orgFilterIds && orgFilterIds.length > 0) {
    whereClause.OR = [
      { primaryOrganizationId: { in: orgFilterIds } },
      { userOrganizations: { some: { organizationId: { in: orgFilterIds } } } },
    ];
  } else if (orgFilterIds && orgFilterIds.length === 0) {
    // No access
    return NextResponse.json({ users: [], roles: [], organizations: [] });
  }
  console.log("whereClause:", JSON.stringify(whereClause, null, 2));

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const pageSize = parseInt(searchParams.get("pageSize") || "10", 10);
  const skip = (page - 1) * pageSize;

  if (q) {
    whereClause.OR = [
      ...(whereClause.OR || []),
      { username: { contains: q, mode: "insensitive" } },
      { firstName: { contains: q, mode: "insensitive" } },
      { lastName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
    ];
  }

  console.log(
    "About to query users with whereClause:",
    JSON.stringify(whereClause, null, 2)
  );
  const [total, users] = await Promise.all([
    prisma.user.count({ where: whereClause }),
    prisma.user.findMany({
      where: whereClause,
      include: {
        userRoles: {
          include: {
            role: { include: { level: true } },
            organization: { include: { organization: true } },
          },
        },
        primaryOrganization: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
  ]);
  let roles = await prisma.role.findMany({ include: { level: true } });
  if (!isAdmin) {
    const maxLevel = Math.max(
      0,
      ...(session.user.permissions || [])
        .filter((p) => p.resource === "user_management")
        .map((p) => p.level)
    );
    roles = roles.filter((r) => r.level && r.level.hierarchy <= maxLevel);
  }
  let organizations = await prisma.organization.findMany({
    include: { level: true },
  });
  if (orgFilterIds) {
    organizations = organizations.filter((o) => orgFilterIds.includes(o.id));
  }

  const levels = await prisma.level.findMany({
    orderBy: { hierarchy: "asc" },
  });

  return NextResponse.json({
    users,
    roles,
    organizations,
    levels,
    total,
    page,
    pageSize,
    q,
  });
}

export async function POST(request) {
  const guard = await ensurePermission("user_management", ["write"], request);
  if (guard) return guard;
  try {
    const body = await request.json();
    const {
      username,
      email,
      phone,
      firstName,
      lastName,
      password,
      initialLevelId,
      initialRoleId,
      initialOrganizationId,
    } = body;

    if (!username || !firstName || !lastName || !password) {
      return NextResponse.json(
        { error: "فیلدهای الزامی ناقص است" },
        { status: 400 }
      );
    }
    if (!initialLevelId || !initialRoleId || !initialOrganizationId) {
      return NextResponse.json(
        { error: "سطح، نقش و سازمان اولیه الزامی است" },
        { status: 400 }
      );
    }

    const [level, role, organization] = await Promise.all([
      prisma.level.findUnique({
        where: { id: initialLevelId },
      }),
      prisma.role.findUnique({
        where: { id: initialRoleId },
        include: { level: true },
      }),
      prisma.organization.findUnique({
        where: { id: initialOrganizationId },
        include: { level: true },
      }),
    ]);

    if (!level || !role || !organization) {
      return NextResponse.json(
        { error: "سطح، نقش یا سازمان معتبر نیست" },
        { status: 400 }
      );
    }

    // Validate that role and organization belong to the selected level
    if (
      role.levelId !== initialLevelId ||
      organization.levelId !== initialLevelId
    ) {
      return NextResponse.json(
        { error: "نقش و سازمان باید متعلق به سطح انتخابی باشند" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        username,
        email: email || null,
        phone: phone || null,
        firstName,
        lastName,
        password: hashedPassword,
        primaryOrganizationId: initialOrganizationId,
      },
    });

    // Create or reuse UserOrganization
    let userOrg = await prisma.userOrganization.findUnique({
      where: {
        userId_organizationId: {
          userId: created.id,
          organizationId: initialOrganizationId,
        },
      },
    });
    if (!userOrg) {
      userOrg = await prisma.userOrganization.create({
        data: {
          userId: created.id,
          organizationId: initialOrganizationId,
          isActive: true,
        },
      });
    }
    await prisma.userRole.create({
      data: {
        userId: created.id,
        roleId: initialRoleId,
        organizationId: userOrg.id,
        isActive: true,
      },
    });

    return NextResponse.json({ user: created });
  } catch (err) {
    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}
