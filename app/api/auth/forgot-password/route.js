import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import smsService from "@/lib/sms";

export async function POST(request) {
  try {
    const { identifier } = await request.json();

    if (!identifier) {
      return NextResponse.json(
        { error: "شماره تلفن یا ایمیل الزامی است" },
        { status: 400 }
      );
    }

    // جستجوی کاربر بر اساس شماره تلفن یا ایمیل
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

    // تولید کد بازیابی
    const resetCode = smsService.generateRandomCode(6);
    const resetCodeExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 دقیقه

    // ذخیره کد بازیابی در دیتابیس
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetCode: resetCode,
        passwordResetAt: resetCodeExpiry,
      },
    });

    // ارسال کد بازیابی
    if (user.phone && smsService.isValidIranianPhone(user.phone)) {
      const normalizedPhone = smsService.normalizeIranianPhone(user.phone);
      const smsResult = await smsService.sendPasswordResetCode(
        normalizedPhone,
        resetCode
      );

      if (!smsResult.success) {
        console.error("SMS sending failed:", smsResult.error);
        return NextResponse.json(
          { error: "خطا در ارسال پیامک. لطفاً دوباره تلاش کنید." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "کد بازیابی به شماره تلفن شما ارسال شد",
        method: "sms",
        maskedPhone: maskPhone(user.phone),
      });
    } else if (user.email) {
      // TODO: پیاده‌سازی ارسال ایمیل
      return NextResponse.json(
        { error: "ارسال ایمیل هنوز پیاده‌سازی نشده است" },
        { status: 501 }
      );
    } else {
      return NextResponse.json(
        { error: "شماره تلفن یا ایمیل معتبری برای این کاربر یافت نشد" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}

// تابع کمکی برای پوشاندن شماره تلفن
function maskPhone(phone) {
  if (!phone || phone.length < 4) return "****";
  return phone.substring(0, 4) + "****" + phone.substring(phone.length - 2);
}
