import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function getAdminSession() {
  const session = await getServerSession(authOptions);
  const isAdmin = session?.user?.roles?.some((r) => r.code === "system_admin");
  return { session, isAdmin };
}

export async function ensureAdmin() {
  const { session, isAdmin } = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

export async function ensurePermission(
  resourceOrResources,
  actions = [],
  request = null
) {
  console.log("=== DEBUG ensurePermission ===");
  console.log("Resources:", resourceOrResources);
  console.log("Actions:", actions);

  // Try to get session first
  let session = await getServerSession(authOptions);
  console.log(
    "Initial session user:",
    JSON.stringify(session?.user || null, null, 2)
  );

  // If session doesn't have complete data, try to get token directly
  if ((!session?.user?.roles || !session?.user?.permissions) && request) {
    console.log("Session incomplete, trying token...");
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    console.log("Token:", JSON.stringify(token || null, null, 2));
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

  console.log(
    "Final session user:",
    JSON.stringify(session?.user || null, null, 2)
  );

  if (!session) {
    console.log("No session - returning 401");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isAdmin = session?.user?.roles?.some((r) => r.code === "system_admin");
  console.log("isAdmin:", isAdmin);

  if (isAdmin) {
    console.log("Admin access granted");
    return null;
  }

  const resources = Array.isArray(resourceOrResources)
    ? resourceOrResources
    : [resourceOrResources];
  const perms = session.user.permissions || [];
  console.log("User permissions:", JSON.stringify(perms, null, 2));
  console.log("Checking resources:", resources);
  console.log("Checking actions:", actions);

  let has = perms.some(
    (p) =>
      resources.includes(p.resource) &&
      (actions.length === 0 || actions.includes(p.action))
  );
  console.log("Permission check result:", has);

  if (!has) {
    console.log("Permission denied - trying DB fallback...");
    // Fallback: fetch fresh permissions from DB to reflect recent changes without re-login
    try {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
          userRoles: {
            include: {
              role: {
                include: {
                  level: true,
                  rolePermissions: {
                    include: { permission: { include: { resource: true } } },
                  },
                },
              },
              organization: {
                include: { organization: true },
              },
            },
          },
        },
      });
      const freshPerms = [];
      for (const ur of user?.userRoles || []) {
        if (!ur.isActive) continue;
        for (const rp of ur.role.rolePermissions || []) {
          if (!rp.isGranted) continue;
          freshPerms.push({
            resource: rp.permission.resource.code,
            action: rp.permission.action,
          });
        }
      }
      has = freshPerms.some(
        (p) =>
          resources.includes(p.resource) &&
          (actions.length === 0 || actions.includes(p.action))
      );
    } catch (_) {
      // ignore and fall through to forbidden
    }
  }
  if (!has) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}
