"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/auth/login");
      return;
    }

    // بررسی اینکه کاربر مدیر سیستم است یا نه
    const hasSystemAdminRole = session.user.roles?.some(
      (role) => role.code === "system_admin"
    );
    if (!hasSystemAdminRole) {
      router.push("/dashboard");
      return;
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const hasSystemAdminRole = session.user.roles?.some(
    (role) => role.code === "system_admin"
  );
  if (!hasSystemAdminRole) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* هدر صفحه */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            پنل مدیریت سیستم
          </h1>
          <p className="text-gray-600">
            مدیریت کاربران، نقش‌ها، دسترسی‌ها و تنظیمات سیستم
          </p>
        </div>

        {/* آمار کلی سیستم */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                  />
                </svg>
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">کل کاربران</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">
                  کاربران فعال
                </p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100">
                <svg
                  className="w-6 h-6 text-yellow-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">سازمان‌ها</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100">
                <svg
                  className="w-6 h-6 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h2m0 0h2m-2 0V7m0 0h2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v2m0 0v6a2 2 0 01-2 2h-2m0 0h-2"
                  />
                </svg>
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">نقش‌ها</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>
        </div>

        {/* منوی مدیریت */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* مدیریت کاربران */}
          <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                مدیریت کاربران
              </h3>
              <svg
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                />
              </svg>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              ایجاد، ویرایش و مدیریت کاربران سیستم
            </p>
            <div className="flex space-x-2 space-x-reverse">
              <a href="/users" className="btn-primary text-sm px-3 py-1">
                مشاهده
              </a>
              <a
                href="/auth/register"
                className="btn-secondary text-sm px-3 py-1"
              >
                افزودن
              </a>
            </div>
          </div>

          {/* مدیریت نقش‌ها */}
          <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                مدیریت نقش‌ها
              </h3>
              <svg
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h2m0 0h2m-2 0V7m0 0h2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v2m0 0v6a2 2 0 01-2 2h-2m0 0h-2"
                />
              </svg>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              تعریف نقش‌ها و تخصیص دسترسی‌ها
            </p>
            <div className="flex space-x-2 space-x-reverse">
              <a href="/roles" className="btn-primary text-sm px-3 py-1">
                مشاهده
              </a>
              <a href="/roles" className="btn-secondary text-sm px-3 py-1">
                افزودن
              </a>
            </div>
          </div>

          {/* مدیریت سازمان‌ها */}
          <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                مدیریت سازمان‌ها
              </h3>
              <svg
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              مدیریت ساختار سازمانی و سلسله مراتب
            </p>
            <div className="flex space-x-2 space-x-reverse">
              <a
                href="/organizations"
                className="btn-primary text-sm px-3 py-1"
              >
                مشاهده
              </a>
              <a
                href="/organizations"
                className="btn-secondary text-sm px-3 py-1"
              >
                افزودن
              </a>
            </div>
          </div>

          {/* مدیریت دسترسی‌ها */}
          <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                مدیریت دسترسی‌ها
              </h3>
              <svg
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              تعریف و مدیریت مجوزها و دسترسی‌ها
            </p>
            <div className="flex space-x-2 space-x-reverse">
              <a href="/permissions" className="btn-primary text-sm px-3 py-1">
                مشاهده
              </a>
              <a
                href="/permissions"
                className="btn-secondary text-sm px-3 py-1"
              >
                افزودن
              </a>
            </div>
          </div>

          {/* تنظیمات سیستم */}
          <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                تنظیمات سیستم
              </h3>
              <svg
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              تنظیمات عمومی و پیکربندی سیستم
            </p>
            <div className="flex space-x-2 space-x-reverse">
              <button className="btn-primary text-sm px-3 py-1">مشاهده</button>
            </div>
          </div>

          {/* مدیریت پایگاه دانش */}
          <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                پایگاه دانش
              </h3>
              <svg
                className="w-8 h-8 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              مدیریت پایگاه دانش و پاسخ‌های استاندارد
            </p>
            <div className="flex space-x-2 space-x-reverse">
              <a
                href="/admin/knowledge-base"
                className="btn-primary text-sm px-3 py-1"
              >
                مشاهده
              </a>
              <a
                href="/admin/knowledge-base"
                className="btn-secondary text-sm px-3 py-1"
              >
                افزودن
              </a>
            </div>
          </div>

          {/* مدیریت منابع */}
          <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                مدیریت منابع
              </h3>
              <svg
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-8 4h10M5 8h14M7 4h10"
                />
              </svg>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              تعریف و مدیریت منابع سیستم برای تخصیص مجوزها
            </p>
            <div className="flex space-x-2 space-x-reverse">
              <a href="/resources" className="btn-primary text-sm px-3 py-1">
                مشاهده
              </a>
              <a href="/resources" className="btn-secondary text-sm px-3 py-1">
                افزودن
              </a>
            </div>
          </div>

          {/* گزارشات */}
          <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">گزارشات</h3>
              <svg
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              مشاهده آمار و گزارشات سیستم
            </p>
            <div className="flex space-x-2 space-x-reverse">
              <button className="btn-primary text-sm px-3 py-1">مشاهده</button>
            </div>
          </div>
        </div>

        {/* آخرین فعالیت‌ها */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            آخرین فعالیت‌ها
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full ml-3"></div>
                <span className="text-sm text-gray-700">
                  سیستم راه‌اندازی شد
                </span>
              </div>
              <span className="text-xs text-gray-500">همین الان</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full ml-3"></div>
                <span className="text-sm text-gray-700">
                  کاربر مدیر سیستم ایجاد شد
                </span>
              </div>
              <span className="text-xs text-gray-500">همین الان</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-purple-500 rounded-full ml-3"></div>
                <span className="text-sm text-gray-700">
                  دیتابیس اولیه‌سازی شد
                </span>
              </div>
              <span className="text-xs text-gray-500">همین الان</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
