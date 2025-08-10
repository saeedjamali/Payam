import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

// Replace a role's permissions with the provided list (ids or `${resourceId}:${action}` tokens)
export async function PUT(request, { params }) {
  const guard = await ensurePermission(
    "system_settings",
    ["edit", "write"],
    request
  );
  if (guard) return guard;
  const { id: roleId } = params;
  const { permissionTokens } = await request.json();

  if (!Array.isArray(permissionTokens)) {
    return NextResponse.json(
      { error: "permissionTokens باید آرایه باشد" },
      { status: 400 }
    );
  }

  // Map tokens to permission ids (auto-create missing permissions)
  const desiredPermissionIds = new Set();
  for (const token of permissionTokens) {
    if (typeof token !== "string") continue;
    if (token.includes(":")) {
      const [resourceId, action] = token.split(":");
      let perm = await prisma.permission.findFirst({
        where: { resourceId, action },
      });
      if (!perm) {
        try {
          perm = await prisma.permission.create({
            data: { resourceId, action, name: `${action}` },
          });
        } catch (_) {
          perm = await prisma.permission.findFirst({
            where: { resourceId, action },
          });
        }
      }
      if (perm) desiredPermissionIds.add(perm.id);
    } else {
      desiredPermissionIds.add(token);
    }
  }

  // Current role permissions
  const current = await prisma.rolePermission.findMany({ where: { roleId } });
  const currentIds = new Set(current.map((rp) => rp.permissionId));

  // Compute to add and to remove
  const toAdd = [...desiredPermissionIds].filter((pid) => !currentIds.has(pid));
  const toRemove = [...currentIds].filter(
    (pid) => !desiredPermissionIds.has(pid)
  );

  if (toAdd.length) {
    await prisma.rolePermission.createMany({
      data: toAdd.map((permissionId) => ({
        roleId,
        permissionId,
        isGranted: true,
      })),
    });
  }
  if (toRemove.length) {
    await prisma.rolePermission.deleteMany({
      where: { roleId, permissionId: { in: toRemove } },
    });
  }

  const updated = await prisma.role.findUnique({
    where: { id: roleId },
    include: {
      rolePermissions: {
        include: { permission: { include: { resource: true } } },
      },
      level: true,
    },
  });

  return NextResponse.json({ role: updated });
}

// Add a single permission to role (by id or `${resourceId}:${action}`)
export async function POST(request, { params }) {
  const guard = await ensurePermission(
    "system_settings",
    ["edit", "write"],
    request
  );
  if (guard) return guard;
  const { id: roleId } = params;
  const body = await request.json();
  let permissionId = body.permissionId;
  if (!permissionId && body.token) {
    if (typeof body.token === "string" && body.token.includes(":")) {
      const [resourceId, action] = body.token.split(":");
      const perm = await prisma.permission.findFirst({
        where: { resourceId, action },
      });
      permissionId = perm?.id;
    }
  }
  if (!permissionId && body.resourceId && body.action) {
    const perm = await prisma.permission.findFirst({
      where: { resourceId: body.resourceId, action: body.action },
    });
    permissionId = perm?.id;
  }
  if (!permissionId) {
    return NextResponse.json(
      { error: "permissionId نامعتبر است" },
      { status: 400 }
    );
  }
  await prisma.rolePermission.upsert({
    where: { roleId_permissionId: { roleId, permissionId } },
    update: { isGranted: true },
    create: { roleId, permissionId, isGranted: true },
  });
  const updated = await prisma.role.findUnique({
    where: { id: roleId },
    include: {
      rolePermissions: {
        include: { permission: { include: { resource: true } } },
      },
      level: true,
    },
  });
  return NextResponse.json({ role: updated });
}

// Remove a single permission from role
export async function DELETE(request, { params }) {
  const guard = await ensurePermission(
    "system_settings",
    ["edit", "delete"],
    request
  );
  if (guard) return guard;
  const { id: roleId } = params;
  let permissionId = null;
  try {
    const bodyText = await request.text();
    if (bodyText) {
      const body = JSON.parse(bodyText);
      permissionId = body.permissionId || null;
      if (
        !permissionId &&
        body.token &&
        typeof body.token === "string" &&
        body.token.includes(":")
      ) {
        const [resourceId, action] = body.token.split(":");
        const perm = await prisma.permission.findFirst({
          where: { resourceId, action },
        });
        permissionId = perm?.id || null;
      }
      if (!permissionId && body.resourceId && body.action) {
        const perm = await prisma.permission.findFirst({
          where: { resourceId: body.resourceId, action: body.action },
        });
        permissionId = perm?.id || null;
      }
    }
  } catch (_) {}
  if (!permissionId) {
    return NextResponse.json(
      { error: "permissionId نامعتبر است" },
      { status: 400 }
    );
  }
  await prisma.rolePermission.deleteMany({ where: { roleId, permissionId } });
  const updated = await prisma.role.findUnique({
    where: { id: roleId },
    include: {
      rolePermissions: {
        include: { permission: { include: { resource: true } } },
      },
      level: true,
    },
  });
  return NextResponse.json({ role: updated });
}
