"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";

export default function AdminHelpPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return router.push("/auth/login");
    const isAdmin = session.user.roles?.some((r) => r.code === "system_admin");
    if (!isAdmin) return router.push("/dashboard");
  }, [session, status, router]);

  if (status === "loading" || !session) return null;

  return (
    <DashboardLayout>
      <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
        <h1 className="text-2xl font-bold">راهنمای مدیریت سیستم</h1>

        <section>
          <h2 className="text-lg font-semibold mb-2">مدیریت سازمان‌ها</h2>
          <ul className="list-disc pr-5 text-gray-700 space-y-1">
            <li>از مسیر «مدیریت سازمان‌ها» به صفحه سازمان‌ها بروید.</li>
            <li>
              سازمان جدید با نام، کد (اختیاری)، سطح و سازمان بالادست (اختیاری)
              ایجاد کنید.
            </li>
            <li>ساختار سلسله‌مراتبی را با تعیین «بالادست» شکل دهید.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">مدیریت دسترسی‌ها</h2>
          <ul className="list-disc pr-5 text-gray-700 space-y-1">
            <li>
              در صفحه «دسترسی‌ها»، برای هر منبع عملیات‌های
              خواندن/نوشتن/ویرایش/حذف را تعریف کنید.
            </li>
            <li>نام نمایشی و توضیح برای خوانایی بهتر وارد کنید.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">مدیریت نقش‌ها</h2>
          <ul className="list-disc pr-5 text-gray-700 space-y-1">
            <li>نقش جدید با نام، کد و سطح ایجاد کنید.</li>
            <li>
              مجوزها را از لیست منابع برای نقش انتخاب کنید تا سطح دسترسی نقش
              مشخص شود.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">مدیریت کاربران</h2>
          <ul className="list-disc pr-5 text-gray-700 space-y-1">
            <li>کاربر جدید ایجاد کنید.</li>
            <li>برای کاربر نقش تخصیص دهید. سازمان در تخصیص نقش اختیاری است.</li>
            <li>نقش «system_admin» دسترسی کامل دارد.</li>
          </ul>
        </section>
      </div>
    </DashboardLayout>
  );
}
