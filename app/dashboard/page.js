"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/auth/login");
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* هدر صفحه */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            خوش آمدید، {session.user.fullName}
          </h1>
          <p className="text-gray-600">
            به داشبورد سیستم تیکتینگ پیام خوش آمدید
          </p>
        </div>

        {/* اطلاعات کاربر */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* اطلاعات شخصی */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              اطلاعات شخصی
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">نام کاربری:</span>
                <span className="font-medium">{session.user.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">ایمیل:</span>
                <span className="font-medium">
                  {session.user.email || "تعریف نشده"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">شماره تلفن:</span>
                <span className="font-medium">
                  {session.user.phone || "تعریف نشده"}
                </span>
              </div>
              {session.user.primaryOrganization && (
                <div className="flex justify-between">
                  <span className="text-gray-600">سازمان:</span>
                  <span className="font-medium">
                    {session.user.primaryOrganization.name}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* نقش‌ها */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              نقش‌های شما
            </h2>
            <div className="space-y-3">
              {session.user.roles?.map((role, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{role.name}</p>
                    <p className="text-sm text-gray-600">
                      سطح: {role.level.name}
                      {role.organization && ` - ${role.organization.name}`}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    فعال
                  </span>
                </div>
              )) || (
                <p className="text-gray-500 text-center py-4">
                  هیچ نقشی تعریف نشده است
                </p>
              )}
            </div>
          </div>
        </div>

        {/* دسترسی‌ها */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            دسترسی‌های شما
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {session.user.permissions
              ?.reduce((acc, permission) => {
                const existing = acc.find(
                  (p) => p.resource === permission.resource
                );
                if (existing) {
                  existing.actions.push(permission.action);
                } else {
                  acc.push({
                    resource: permission.resource,
                    actions: [permission.action],
                  });
                }
                return acc;
              }, [])
              .map((permission, index) => (
                <div
                  key={index}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <h3 className="font-medium text-gray-900 mb-2">
                    {getResourceName(permission.resource)}
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {permission.actions.map((action, actionIndex) => (
                      <span
                        key={actionIndex}
                        className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        {getActionName(action)}
                      </span>
                    ))}
                  </div>
                </div>
              )) || (
              <p className="text-gray-500 text-center py-4 col-span-full">
                هیچ دسترسی‌ای تعریف نشده است
              </p>
            )}
          </div>
        </div>

        {/* آمار سریع */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm p-6 text-center">
            <div className="text-2xl font-bold text-blue-600">0</div>
            <div className="text-sm text-gray-600">تیکت‌های باز</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6 text-center">
            <div className="text-2xl font-bold text-green-600">0</div>
            <div className="text-sm text-gray-600">تیکت‌های بسته</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6 text-center">
            <div className="text-2xl font-bold text-yellow-600">0</div>
            <div className="text-sm text-gray-600">در انتظار پاسخ</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {session.user.roles?.length || 0}
            </div>
            <div className="text-sm text-gray-600">نقش‌های فعال</div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// توابع کمکی برای نمایش نام‌های فارسی
function getResourceName(code) {
  const names = {
    staff_list: "لیست پرسنل",
    competitions_list: "لیست مسابقات",
    cultural_programs: "برنامه‌های فرهنگی",
    reports: "گزارشات",
    system_settings: "تنظیمات سیستم",
    user_management: "مدیریت کاربران",
  };
  return names[code] || code;
}

function getActionName(action) {
  const names = {
    read: "خواندن",
    write: "نوشتن",
    edit: "ویرایش",
    delete: "حذف",
  };
  return names[action] || action;
}
