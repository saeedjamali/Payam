"use client";

import Link from "next/link";
import { useState } from "react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white">
      <div className="w-full max-w-md space-y-8">
        {/* لوگو و عنوان */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">سیستم پیام</h1>
          <p className="text-lg text-gray-600">
            سیستم مدیریت تیکت و ارتباطات سازمانی
          </p>
        </div>

        {/* کارت‌های دسترسی سریع */}
        <div className="grid grid-cols-1 gap-4 mt-8">
          <Link
            href="/auth/login"
            className="block w-full rounded-lg bg-primary-600 px-4 py-3 text-center text-white font-medium hover:bg-primary-700 transition-colors"
          >
            ورود به سیستم
          </Link>

          <Link
            href="/auth/register"
            className="block w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            ثبت نام
          </Link>
        </div>

        {/* ویژگی‌های سیستم */}
        <div className="mt-12 grid grid-cols-1 gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>سیستم مدیریت سطح، نقش و دسترسی</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>ساختار سلسله مراتبی سازمانی</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>احراز هویت امن</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>ارسال پیامک</span>
          </div>
        </div>

        {/* اطلاعات تماس */}
        <div className="text-center text-xs text-gray-500 mt-8">
          <p>نسخه 1.0.0</p>
          <p>طراحی و توسعه: تیم فناوری</p>
        </div>
      </div>
    </div>
  );
}
