import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(request, { params }) {
  const guard = await ensurePermission(
    "user_management",
    ["edit", "write"],
    request
  );
  if (guard) return guard;
  const { id } = params;
  const { password } = await request.json();
  if (!password || password.length < 6) {
    return NextResponse.json(
      { error: "رمز عبور باید حداقل 6 کاراکتر باشد" },
      { status: 400 }
    );
  }
  const hashed = await bcrypt.hash(password, 10);
  await prisma.user.update({ where: { id }, data: { password: hashed } });
  return NextResponse.json({ success: true });
}
