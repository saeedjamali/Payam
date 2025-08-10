import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const { identifier, resetCode, newPassword } = await request.json();

    // اعتبارسنجی ورودی‌ها
    if (!identifier || !resetCode || !newPassword) {
      return NextResponse.json(
        { error: "تمام فیلدها الزامی هستند" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "رمز عبور باید حداقل 6 کاراکتر باشد" },
        { status: 400 }
      );
    }

    // جستجوی کاربر
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: identifier },
          { email: identifier },
          { username: identifier },
        ],
        isActive: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "کاربری با این مشخصات یافت نشد" },
        { status: 404 }
      );
    }

    // بررسی کد بازیابی
    if (!user.passwordResetCode || !user.passwordResetAt) {
      return NextResponse.json(
        { error: "درخواست بازیابی رمز عبور یافت نشد" },
        { status: 400 }
      );
    }

    if (user.passwordResetCode !== resetCode) {
      return NextResponse.json(
        { error: "کد بازیابی اشتباه است" },
        { status: 400 }
      );
    }

    // بررسی انقضای کد
    if (new Date() > user.passwordResetAt) {
      return NextResponse.json(
        { error: "کد بازیابی منقضی شده است" },
        { status: 400 }
      );
    }

    // هش کردن رمز عبور جدید
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // به‌روزرسانی رمز عبور و حذف کد بازیابی
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        passwordResetCode: null,
        passwordResetAt: null,
      },
    });

    // حذف تمام session‌های فعال کاربر برای امنیت
    await prisma.session.updateMany({
      where: { userId: user.id },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: "رمز عبور با موفقیت تغییر کرد",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}
