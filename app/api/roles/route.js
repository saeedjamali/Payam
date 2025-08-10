import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

export async function GET(request) {
  const guard = await ensurePermission("system_settings", ["read"], request);
  if (guard) return guard;
  const roles = await prisma.role.findMany({
    include: {
      level: true,
      rolePermissions: {
        include: { permission: { include: { resource: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  const resources = await prisma.resource.findMany();
  const levels = await prisma.level.findMany();
  const permissions = await prisma.permission.findMany({
    include: { resource: true },
  });
  return NextResponse.json({ roles, resources, levels, permissions });
}

export async function POST(request) {
  const guard = await ensurePermission(
    "system_settings",
    ["write", "edit"],
    request
  );
  if (guard) return guard;
  const body = await request.json();
  const { name, code, levelId, description, permissionIds } = body;
  const role = await prisma.role.create({
    data: { name, code, levelId, description },
  });
  if (Array.isArray(permissionIds) && permissionIds.length) {
    // permissionIds can be either raw permission ids or encoded as `${resourceId}:${action}`
    const toCreate = [];
    const resources = await prisma.resource.findMany();
    const resourceIdById = new Set(resources.map((r) => r.id));
    for (const token of permissionIds) {
      if (token.includes(":")) {
        const [resourceId, action] = token.split(":");
        if (!resourceIdById.has(resourceId)) continue;
        let perm = await prisma.permission.findFirst({
          where: { resourceId, action },
        });
        if (!perm) {
          perm = await prisma.permission.create({
            data: { resourceId, action, name: `${action}` },
          });
        }
        toCreate.push({
          roleId: role.id,
          permissionId: perm.id,
          isGranted: true,
        });
      } else {
        toCreate.push({
          roleId: role.id,
          permissionId: token,
          isGranted: true,
        });
      }
    }
    if (toCreate.length) {
      await prisma.rolePermission.createMany({ data: toCreate });
    }
  }
  return NextResponse.json({ role });
}
