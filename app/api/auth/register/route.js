import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const {
      username,
      email,
      phone,
      firstName,
      lastName,
      nationalCode,
      password,
    } = await request.json();

    // اعتبارسنجی ورودی‌ها
    if (!username || !phone || !firstName || !lastName || !password) {
      return NextResponse.json(
        { error: "فیلدهای الزامی را پر کنید" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "رمز عبور باید حداقل 6 کاراکتر باشد" },
        { status: 400 }
      );
    }

    // بررسی فرمت شماره تلفن
    const phoneRegex = /^09[0-9]{9}$/;
    if (!phoneRegex.test(phone)) {
      return NextResponse.json(
        { error: "شماره تلفن باید با 09 شروع شود و 11 رقم باشد" },
        { status: 400 }
      );
    }

    // بررسی یکتا بودن نام کاربری
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          ...(email ? [{ email }] : []),
          { phone },
          ...(nationalCode ? [{ nationalCode }] : []),
        ],
      },
    });

    if (existingUser) {
      let errorMessage = "کاربری با این مشخصات قبلاً ثبت شده است";

      if (existingUser.username === username) {
        errorMessage = "این نام کاربری قبلاً استفاده شده است";
      } else if (existingUser.email === email) {
        errorMessage = "این ایمیل قبلاً استفاده شده است";
      } else if (existingUser.phone === phone) {
        errorMessage = "این شماره تلفن قبلاً استفاده شده است";
      } else if (existingUser.nationalCode === nationalCode) {
        errorMessage = "این کد ملی قبلاً استفاده شده است";
      }

      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    // هش کردن رمز عبور
    const hashedPassword = await bcrypt.hash(password, 10);

    // ایجاد کاربر جدید
    const newUser = await prisma.user.create({
      data: {
        username,
        email: email || null,
        phone,
        firstName,
        lastName,
        nationalCode: nationalCode || null,
        password: hashedPassword,
        isActive: true,
      },
    });

    // حذف رمز عبور از پاسخ برای امنیت
    const { password: _, ...userResponse } = newUser;

    return NextResponse.json({
      success: true,
      message: "ثبت نام با موفقیت انجام شد",
      user: userResponse,
    });
  } catch (error) {
    console.error("Register error:", error);

    // بررسی خطاهای یکتا بودن Prisma
    if (error.code === "P2002") {
      const field = error.meta?.target?.[0];
      let errorMessage = "اطلاعات تکراری وارد شده است";

      switch (field) {
        case "username":
          errorMessage = "این نام کاربری قبلاً استفاده شده است";
          break;
        case "email":
          errorMessage = "این ایمیل قبلاً استفاده شده است";
          break;
        case "phone":
          errorMessage = "این شماره تلفن قبلاً استفاده شده است";
          break;
        case "nationalCode":
          errorMessage = "این کد ملی قبلاً استفاده شده است";
          break;
      }

      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}
