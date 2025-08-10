"use client";

import DashboardLayout from "@/components/DashboardLayout";
import SectionHeader from "@/components/SectionHeader";
import {
  DocumentTextIcon,
  TicketIcon,
  UserGroupIcon,
  CogIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowPathIcon,
  XCircleIcon,
  EyeIcon,
  PlayIcon,
  PauseIcon,
  ArrowRightCircleIcon,
  BookOpenIcon,
} from "@heroicons/react/24/outline";

export default function DocsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <SectionHeader
          title="مستندات سیستم پیام"
          subtitle="راهنمای کامل استفاده از سیستم مدیریت تیکت و ارتباطات"
          icon={DocumentTextIcon}
        />

        {/* Overview */}
        <div className="data-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <DocumentTextIcon className="h-6 w-6 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">معرفی سیستم</h2>
          </div>
          <div className="prose prose-gray max-w-none">
            <p className="text-gray-700 text-lg leading-8">
              سیستم پیام یک پلتفرم جامع برای مدیریت تیکت‌ها، ارتباطات سازمانی و
              کنترل دسترسی‌ها است. این سامانه شامل ماژول‌های مدیریت کاربران،
              نقش‌ها، مجوزها، سازمان‌ها، منابع و سیستم تیکت‌گذاری پیشرفته
              می‌باشد.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">
                  🎫 مدیریت تیکت
                </h4>
                <p className="text-sm text-blue-800">
                  سیستم پیشرفته تیکت‌گذاری با امکان ارجاع، پیگیری و مدیریت وضعیت
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-2">
                  👥 مدیریت کاربران
                </h4>
                <p className="text-sm text-green-800">
                  سیستم کامل مدیریت کاربران، نقش‌ها و دسترسی‌ها
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-900 mb-2">
                  🏢 مدیریت سازمانی
                </h4>
                <p className="text-sm text-purple-800">
                  ساختار سلسله‌مراتبی سازمان‌ها و کنترل دسترسی سطحی
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Ticketing System */}
        <div className="data-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <TicketIcon className="h-6 w-6 text-purple-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              سیستم تیکت‌گذاری
            </h2>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              📋 ویژگی‌های تیکت
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  فیلدهای اصلی تیکت
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>
                    • <strong>عنوان:</strong> عنوان کوتاه و واضح تیکت
                  </li>
                  <li>
                    • <strong>شرح:</strong> توضیحات تفصیلی مسئله یا درخواست
                  </li>
                  <li>
                    • <strong>دسته‌بندی:</strong> دسته‌بندی چندسطحی خطاها (قابل
                    تعریف توسط مدیر)
                  </li>
                  <li>
                    • <strong>کد پرسنلی:</strong> شناسه کاربر ایجادکننده
                  </li>
                  <li>
                    • <strong>کد منطقه:</strong> شناسه منطقه مربوطه
                  </li>
                  <li>
                    • <strong>مکان:</strong> موقعیت جغرافیایی یا مکان رخداد
                  </li>
                  <li>
                    • <strong>اولویت:</strong> آنی، فوری، عادی
                  </li>
                  <li>
                    • <strong>نوع:</strong> عمومی، موردی
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                  <ClockIcon className="h-5 w-5 text-blue-500" />
                  فیلدهای زمانی
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>
                    • <strong>تاریخ ایجاد:</strong> زمان ثبت تیکت
                  </li>
                  <li>
                    • <strong>تاریخ مشاهده:</strong> اولین بار مشاهده توسط
                    گیرنده
                  </li>
                  <li>
                    • <strong>تاریخ آخرین فعالیت:</strong> آخرین پیام یا تغییر
                    وضعیت
                  </li>
                  <li>
                    • <strong>تاریخ حل شدن:</strong> زمان تعیین وضعیت RESOLVED
                  </li>
                  <li>
                    • <strong>تاریخ لغو:</strong> زمان لغو تیکت
                  </li>
                  <li>
                    • <strong>تاریخ بازگشایی:</strong> زمان بازگشایی مجدد
                  </li>
                </ul>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              🔄 چرخه حیات تیکت
            </h3>

            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-blue-100 p-4 rounded-lg text-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <TicketIcon className="h-6 w-6 text-white" />
                  </div>
                  <h5 className="font-semibold text-blue-900">NEW 🆕</h5>
                  <p className="text-xs text-blue-800 mt-1">
                    تیکت جدید ایجاد شده
                  </p>
                  <div className="text-xs text-blue-600 mt-2 px-2 py-1 bg-blue-50 rounded">
                    انتقال خودکار: مشاهده → OPEN
                  </div>
                </div>
                <div className="bg-indigo-100 p-4 rounded-lg text-center">
                  <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <EyeIcon className="h-6 w-6 text-white" />
                  </div>
                  <h5 className="font-semibold text-indigo-900">OPEN 👁️</h5>
                  <p className="text-xs text-indigo-800 mt-1">
                    مشاهده شده توسط گیرنده
                  </p>
                  <div className="text-xs text-indigo-600 mt-2 px-2 py-1 bg-indigo-50 rounded">
                    انتقال خودکار: پاسخ → IN_PROGRESS
                  </div>
                </div>
                <div className="bg-purple-100 p-4 rounded-lg text-center">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <PlayIcon className="h-6 w-6 text-white" />
                  </div>
                  <h5 className="font-semibold text-purple-900">
                    IN_PROGRESS 🔄
                  </h5>
                  <p className="text-xs text-purple-800 mt-1">
                    در حال بررسی و پاسخ
                  </p>
                  <div className="text-xs text-purple-600 mt-2 px-2 py-1 bg-purple-50 rounded">
                    عملیات: RESOLVED, ON_HOLD, ارجاع
                  </div>
                </div>
                <div className="bg-green-100 p-4 rounded-lg text-center">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircleIcon className="h-6 w-6 text-white" />
                  </div>
                  <h5 className="font-semibold text-green-900">RESOLVED ✅</h5>
                  <p className="text-xs text-green-800 mt-1">
                    حل شده توسط ایجادکننده
                  </p>
                  <div className="text-xs text-green-600 mt-2 px-2 py-1 bg-green-50 rounded">
                    هیچ عملیات دیگری ندارد
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                <div className="bg-orange-100 p-4 rounded-lg text-center">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <PauseIcon className="h-6 w-6 text-white" />
                  </div>
                  <h5 className="font-semibold text-orange-900">ON_HOLD ⏳</h5>
                  <p className="text-xs text-orange-800 mt-1">
                    متوقف شده توسط گیرنده
                  </p>
                  <div className="text-xs text-orange-600 mt-2 px-2 py-1 bg-orange-50 rounded">
                    برگشت به IN_PROGRESS
                  </div>
                </div>
                <div className="bg-red-100 p-4 rounded-lg text-center">
                  <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <XCircleIcon className="h-6 w-6 text-white" />
                  </div>
                  <h5 className="font-semibold text-red-900">CANCELLED ❌</h5>
                  <p className="text-xs text-red-800 mt-1">
                    لغو شده توسط ایجادکننده
                  </p>
                  <div className="text-xs text-red-600 mt-2 px-2 py-1 bg-red-50 rounded">
                    قابل بازگشایی به NEW توسط ایجادکننده
                  </div>
                </div>
                <div className="bg-gray-100 p-4 rounded-lg text-center">
                  <div className="w-12 h-12 bg-gray-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <ClockIcon className="h-6 w-6 text-white" />
                  </div>
                  <h5 className="font-semibold text-gray-900">CLOSED 🔒</h5>
                  <p className="text-xs text-gray-800 mt-1">
                    بسته شده بعد از 3 روز عدم فعالیت
                  </p>
                  <div className="text-xs text-gray-600 mt-2 px-2 py-1 bg-gray-50 rounded">
                    بسته شده توسط گیرنده (غیر از ایجادکننده)
                  </div>
                </div>
                <div className="bg-teal-100 p-4 rounded-lg text-center">
                  <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <ArrowRightCircleIcon className="h-6 w-6 text-white" />
                  </div>
                  <h5 className="font-semibold text-teal-900">REFERRAL 📮</h5>
                  <p className="text-xs text-teal-800 mt-1">
                    ارجاع شده به کاربر دیگر
                  </p>
                  <div className="text-xs text-teal-600 mt-2 px-2 py-1 bg-teal-50 rounded">
                    قابل بازپس‌گیری و پاسخ
                  </div>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              📨 سیستم پیام‌رسانی
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800">
                  💬 ویژگی‌های پیام
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• تبادل پیام بین ایجادکننده و گیرنده تیکت</li>
                  <li>• پشتیبانی از ضمیمه تصویر (حداکثر حجم مشخص)</li>
                  <li>• نمایش متفاوت پیام‌های ارسالی و دریافتی</li>
                  <li>• ثبت زمان دقیق ارسال هر پیام</li>
                  <li>• امکان مشاهده تاریخچه کامل مکالمات</li>
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800">
                  🔄 قوانین پیام‌رسانی
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>
                    • تنها ایجادکننده و گیرنده فعلی می‌توانند پیام ارسال کنند
                  </li>
                  <li>
                    • اولین پیام پس از OPEN، وضعیت را به IN_PROGRESS تغییر
                    می‌دهد
                  </li>
                  <li>• ضمیمه‌های تصویر با فرمت‌های مختلف پشتیبانی می‌شوند</li>
                  <li>• هر پیام دارای شناسه منحصر به فرد است</li>
                </ul>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              🔄 انتقال‌های خودکار وضعیت
            </h3>

            <div className="bg-blue-50 p-6 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <ClockIcon className="h-5 w-5" />
                تغییرات خودکار براساس اعمال کاربر
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white p-4 rounded-lg border-l-4 border-blue-500">
                  <h5 className="font-semibold text-blue-900 mb-2">
                    👁️ هنگام مشاهده
                  </h5>
                  <div className="text-sm text-blue-800">
                    <div className="bg-blue-100 px-3 py-1 rounded mb-2 font-mono">
                      NEW → OPEN
                    </div>
                    <p>زمانی که گیرنده برای اولین بار تیکت را مشاهده می‌کند</p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg border-l-4 border-purple-500">
                  <h5 className="font-semibold text-purple-900 mb-2">
                    💬 هنگام ارسال پیام
                  </h5>
                  <div className="text-sm text-purple-800">
                    <div className="bg-purple-100 px-3 py-1 rounded mb-1 font-mono text-xs">
                      OPEN → IN_PROGRESS
                    </div>
                    <div className="bg-purple-100 px-3 py-1 rounded mb-2 font-mono text-xs">
                      REFERRAL → IN_PROGRESS
                    </div>
                    <p>اولین پاسخ گیرنده یا پاسخ پس از ارجاع</p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg border-l-4 border-green-500">
                  <h5 className="font-semibold text-green-900 mb-2">
                    ✅ تغییرات دستی
                  </h5>
                  <div className="text-sm text-green-800">
                    <div className="bg-green-100 px-2 py-1 rounded mb-1 font-mono text-xs">
                      → RESOLVED (ایجادکننده)
                    </div>
                    <div className="bg-green-100 px-2 py-1 rounded mb-1 font-mono text-xs">
                      → ON_HOLD (گیرنده)
                    </div>
                    <div className="bg-green-100 px-2 py-1 rounded mb-2 font-mono text-xs">
                      → CANCELLED (ایجادکننده)
                    </div>
                    <p>تغییرات دستی براساس نقش کاربر</p>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              📚 پایگاه دانش هوشمند (نسخه 3.0)
            </h3>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <BookOpenIcon className="h-5 w-5" />
                سیستم پایگاه دانش پیشرفته
              </h4>
              <p className="text-blue-800 mb-4">
                یکی از ویژگی‌های قدرتمند سیستم تیکتینگ که امکان ذخیره‌سازی،
                مدیریت و پیشنهاد راه‌حل‌های استاندارد را فراهم می‌کند.
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-blue-800 mb-2">
                      🎯 قابلیت‌های اصلی
                    </h5>
                    <ul className="space-y-1 text-sm text-blue-700">
                      <li>
                        • <strong>مدیریت ورودی‌ها:</strong> ایجاد، ویرایش و حذف
                        پاسخ‌های استاندارد
                      </li>
                      <li>
                        • <strong>سیستم تایید:</strong> کنترل کیفیت توسط مدیران
                      </li>
                      <li>
                        • <strong>دسته‌بندی هوشمند:</strong> ارتباط با دسته‌بندی
                        تیکت‌ها
                      </li>
                      <li>
                        • <strong>برچسب‌گذاری:</strong> امکان جستجوی بهتر
                      </li>
                      <li>
                        • <strong>ردیابی منبع:</strong> پیوند با تیکت و پیام
                        اصلی
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-blue-800 mb-2">
                      🚀 ویژگی‌های پیشرفته
                    </h5>
                    <ul className="space-y-1 text-sm text-blue-700">
                      <li>
                        • <strong>پیشنهاد خودکار:</strong> نمایش پاسخ‌های مرتبط
                        هنگام ایجاد تیکت
                      </li>
                      <li>
                        • <strong>امتیازدهی کاربران:</strong> رتبه‌بندی کیفیت
                        پاسخ‌ها
                      </li>
                      <li>
                        • <strong>آمارگیری:</strong> تعداد مشاهده و امتیازات
                      </li>
                      <li>
                        • <strong>کنترل دسترسی:</strong> مجوزهای مختلف برای
                        عملیات
                      </li>
                      <li>
                        • <strong>جستجوی هوشمند:</strong> جستجو در عنوان، محتوا
                        و برچسب‌ها
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <h4 className="text-lg font-semibold text-gray-900 mt-6 mb-4">
              📋 فرآیند کار با پایگاه دانش
            </h4>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">1</span>
                </div>
                <h5 className="font-medium text-green-900 text-center mb-2">
                  ایجاد ورودی
                </h5>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• از طریق پنل مدیریت</li>
                  <li>• از پیام‌های تیکت</li>
                  <li>• محتوای سفارشی</li>
                </ul>
              </div>

              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">2</span>
                </div>
                <h5 className="font-medium text-amber-900 text-center mb-2">
                  بررسی و تایید
                </h5>
                <ul className="text-sm text-amber-800 space-y-1">
                  <li>• بررسی توسط مدیر</li>
                  <li>• ویرایش در صورت نیاز</li>
                  <li>• تایید یا رد درخواست</li>
                </ul>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">3</span>
                </div>
                <h5 className="font-medium text-blue-900 text-center mb-2">
                  استفاده و بازخورد
                </h5>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• نمایش پیشنهادات</li>
                  <li>• امتیازدهی کاربران</li>
                  <li>• بهبود کیفیت</li>
                </ul>
              </div>
            </div>

            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              🔐 سطوح دسترسی
            </h4>

            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-right p-3 font-semibold border-b">
                      نقش
                    </th>
                    <th className="text-right p-3 font-semibold border-b">
                      مشاهده
                    </th>
                    <th className="text-right p-3 font-semibold border-b">
                      ایجاد
                    </th>
                    <th className="text-right p-3 font-semibold border-b">
                      ویرایش
                    </th>
                    <th className="text-right p-3 font-semibold border-b">
                      تایید
                    </th>
                    <th className="text-right p-3 font-semibold border-b">
                      حذف
                    </th>
                    <th className="text-right p-3 font-semibold border-b">
                      امتیازدهی
                    </th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  <tr className="border-b">
                    <td className="p-3 font-medium">کاربر عادی</td>
                    <td className="p-3">✅ موارد تایید شده</td>
                    <td className="p-3">❌</td>
                    <td className="p-3">❌</td>
                    <td className="p-3">❌</td>
                    <td className="p-3">❌</td>
                    <td className="p-3">✅</td>
                  </tr>
                  <tr className="border-b bg-blue-50">
                    <td className="p-3 font-medium">کاربر با مجوز</td>
                    <td className="p-3">✅ همه موارد</td>
                    <td className="p-3">✅</td>
                    <td className="p-3">✅ ورودی‌های خود</td>
                    <td className="p-3">❌</td>
                    <td className="p-3">✅ ورودی‌های خود</td>
                    <td className="p-3">✅</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium">مدیر سیستم</td>
                    <td className="p-3">✅ همه موارد</td>
                    <td className="p-3">✅</td>
                    <td className="p-3">✅ همه موارد</td>
                    <td className="p-3">✅</td>
                    <td className="p-3">✅ همه موارد</td>
                    <td className="p-3">✅</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 className="text-lg font-semibold text-gray-900 mt-6 mb-4">
              🛠️ راهنمای استفاده
            </h4>

            <div className="space-y-4">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-2">
                  برای مدیران: مدیریت پایگاه دانش
                </h5>
                <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
                  <li>از منوی مدیریت، وارد بخش "پایگاه دانش" شوید</li>
                  <li>لیست ورودی‌های موجود را مشاهده کنید</li>
                  <li>ورودی‌های جدید را بررسی و تایید کنید</li>
                  <li>در صورت نیاز، ورودی‌ها را ویرایش کنید</li>
                  <li>از فیلترها برای جستجو استفاده کنید</li>
                </ol>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-2">
                  برای کاربران: اضافه کردن از تیکت
                </h5>
                <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
                  <li>
                    در صفحه جزییات تیکت، روی دکمه "پایگاه دانش" کنار هر پیام
                    کلیک کنید
                  </li>
                  <li>عنوان مناسبی برای ورودی انتخاب کنید</li>
                  <li>برچسب‌های مرتبط اضافه کنید</li>
                  <li>ورودی را ارسال کنید (منتظر تایید مدیر باشید)</li>
                </ol>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-2">
                  برای همه: استفاده از پیشنهادات
                </h5>
                <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
                  <li>هنگام ایجاد تیکت جدید، عنوان و توضیحات را وارد کنید</li>
                  <li>پیشنهادات خودکار در پایین فرم نمایش داده می‌شود</li>
                  <li>روی "مشاهده کامل" کلیک کنید تا راه‌حل کامل را ببینید</li>
                  <li>در صورت مفید بودن، امتیاز مثبت بدهید</li>
                </ol>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              🔄 ویژگی‌های جدید نسخه 2.1
            </h3>

            <div className="bg-emerald-50 p-6 rounded-lg">
              <h4 className="font-semibold text-emerald-900 mb-4 flex items-center gap-2">
                <CheckCircleIcon className="h-5 w-5" />
                ویژگی‌های تازه اضافه شده
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-emerald-800 mb-2">
                      🔄 بازگشایی تیکت‌های لغو شده
                    </h5>
                    <ul className="space-y-1 text-sm text-emerald-700">
                      <li>
                        • <strong>دسترسی:</strong> فقط ایجادکننده تیکت
                      </li>
                      <li>
                        • <strong>شرایط:</strong> تیکت در وضعیت CANCELLED باشد
                      </li>
                      <li>
                        • <strong>وضعیت جدید:</strong> تبدیل به NEW (شروع مجدد)
                      </li>
                      <li>
                        • <strong>فرآیند:</strong> دکمه "🔄 بازگشایی تیکت" در
                        عملیات
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-emerald-800 mb-2">
                      ⏱️ بستن خودکار بعد از 3 روز
                    </h5>
                    <ul className="space-y-1 text-sm text-emerald-700">
                      <li>
                        • <strong>دسترسی:</strong> فقط گیرنده (غیر از
                        ایجادکننده)
                      </li>
                      <li>
                        • <strong>شرایط:</strong> تیکت IN_PROGRESS + 3 روز عدم
                        فعالیت
                      </li>
                      <li>
                        • <strong>وضعیت جدید:</strong> تبدیل به CLOSED
                      </li>
                      <li>
                        • <strong>فرآیند:</strong> دکمه "🔒 بستن تیکت (بعد از 3
                        روز)"
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              🔀 سیستم ارجاع پیشرفته
            </h3>

            <div className="bg-amber-50 p-6 rounded-lg">
              <h4 className="font-semibold text-amber-900 mb-4 flex items-center gap-2">
                <ArrowPathIcon className="h-5 w-5" />
                قوانین ارجاع تیکت (نسخه 2.0)
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-amber-800 mb-2">
                      🎯 انتخاب گیرنده
                    </h5>
                    <ul className="space-y-1 text-sm text-amber-700">
                      <li>
                        • برای تیکت جدید: نقش‌های یک سطح بالاتر از ایجادکننده
                      </li>
                      <li>
                        • برای ارجاع: نقش‌های هم‌سطح یا یک سطح بالاتر از گیرنده
                        فعلی
                      </li>
                      <li>• انتخاب نقش ابتدا، سپس کاربر با آن نقش</li>
                      <li>• محدودیت به سازمان والد در سلسله‌مراتب</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-medium text-amber-800 mb-2">
                      📋 شرایط ارجاع
                    </h5>
                    <ul className="space-y-1 text-sm text-amber-700">
                      <li>
                        • تیکت باید در وضعیت OPEN، IN_PROGRESS یا REFERRAL باشد
                      </li>
                      <li>• تنها گیرنده فعلی می‌تواند تیکت را ارجاع دهد</li>
                      <li>• یادداشت ارجاع (اختیاری) برای توضیح دلیل</li>
                      <li>• تغییر خودکار وضعیت به REFERRAL</li>
                    </ul>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-amber-800 mb-2">
                      🔄 سیستم بازپس‌گیری
                    </h5>
                    <ul className="space-y-1 text-sm text-amber-700">
                      <li>
                        • <strong>شرایط:</strong> تیکت در وضعیت REFERRAL باشد
                      </li>
                      <li>
                        • <strong>دسترسی:</strong> فقط کسی که تیکت را ارجاع داده
                      </li>
                      <li>
                        • <strong>محدودیت:</strong> در هر زمان تا پاسخ گیرنده
                        جدید
                      </li>
                      <li>• بازگردانی به گیرنده قبلی با وضعیت IN_PROGRESS</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-medium text-amber-800 mb-2">
                      ⚡ فرآیند ارجاع
                    </h5>
                    <ol className="space-y-1 text-sm text-amber-700">
                      <li>1. انتخاب نقش هدف از لیست مجاز</li>
                      <li>2. انتخاب کاربر مقصد از نقش انتخاب شده</li>
                      <li>3. وارد کردن یادداشت ارجاع (اختیاری)</li>
                      <li>4. تغییر خودکار وضعیت به REFERRAL</li>
                      <li>5. ثبت تاریخچه کامل در گردش کار</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              📊 تاریخچه و گزارش‌گیری
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800">
                  📈 تاریخچه گردش فرایند (بهبود یافته)
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>
                    • <strong>Timeline View:</strong> نمایش خطی کامل رویدادها
                  </li>
                  <li>
                    • <strong>Diagram View:</strong> نمودار مرحله‌ای گردش کار
                  </li>
                  <li>
                    • <strong>نام کاربران:</strong> نمایش نام و نام خانوادگی به
                    جای کد
                  </li>
                  <li>
                    • <strong>نام نقش‌ها:</strong> نمایش نام نقش‌ها در انتساب‌ها
                  </li>
                  <li>
                    • <strong>آمار دقیق:</strong> مراحل طی شده، پیام‌ها، مدت
                    زمان
                  </li>
                  <li>
                    • <strong>رنگ‌بندی هوشمند:</strong> آیکن و رنگ مناسب هر
                    رویداد
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800">
                  👥 کنترل دسترسی پیشرفته
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>
                    • <strong>ایجادکننده:</strong> همیشه دسترسی کامل دارد
                  </li>
                  <li>
                    • <strong>گیرنده فعلی:</strong> مشاهده، مدیریت و ارجاع
                  </li>
                  <li>
                    • <strong>گیرنده قبلی:</strong> در صورت ارجاع، دسترسی ندارد
                  </li>
                  <li>
                    • <strong>ارجاع‌دهنده:</strong> بازپس‌گیری تا پاسخ گیرنده
                    جدید
                  </li>
                  <li>
                    • <strong>سایر کاربران:</strong> هیچ دسترسی ندارند
                  </li>
                  <li>
                    • <strong>مدیران سیستم:</strong> دسترسی کامل به همه
                  </li>
                </ul>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              📋 جدول عملیات بر اساس وضعیت و نقش
            </h3>

            <div className="bg-slate-50 p-6 rounded-lg overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-200">
                    <th className="text-right p-3 font-semibold ">وضعیت</th>
                    <th className="text-right p-3 font-semibold">ایجادکننده</th>
                    <th className="text-right p-3 font-semibold">
                      گیرنده فعلی
                    </th>
                    <th className="text-right p-3 font-semibold">سایرین</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  <tr className="border-b ">
                    <td className="p-3 font-medium">NEW 🆕</td>
                    <td className="p-3">CANCEL</td>
                    <td className="p-3 text-gray-500">-</td>
                    <td className="p-3 text-gray-500">-</td>
                  </tr>
                  <tr className="border-b bg-white">
                    <td className="p-3 font-medium">OPEN 👁️</td>
                    <td className="p-3">CANCEL</td>
                    <td className="p-3">ON_HOLD, ارجاع</td>
                    <td className="p-3 text-gray-500">-</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium">IN_PROGRESS 🔄</td>
                    <td className="p-3">RESOLVED</td>
                    <td className="p-3">ON_HOLD, ارجاع</td>
                    <td className="p-3 text-gray-500">-</td>
                  </tr>
                  <tr className="border-b bg-white">
                    <td className="p-3 font-medium">ON_HOLD ⏳</td>
                    <td className="p-3 text-gray-500">-</td>
                    <td className="p-3">برگشت به IN_PROGRESS</td>
                    <td className="p-3 text-gray-500">-</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium">RESOLVED ✅</td>
                    <td className="p-3 text-gray-500">-</td>
                    <td className="p-3 text-gray-500">-</td>
                    <td className="p-3 text-gray-500">-</td>
                  </tr>
                  <tr className="border-b bg-white">
                    <td className="p-3 font-medium">CLOSED 🔒</td>
                    <td className="p-3 text-gray-500">-</td>
                    <td className="p-3">بستن (بعد از 3 روز)</td>
                    <td className="p-3 text-gray-500">-</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium">CANCELLED ❌</td>
                    <td className="p-3">REOPEN به NEW</td>
                    <td className="p-3 text-gray-500">-</td>
                    <td className="p-3 text-gray-500">-</td>
                  </tr>
                  <tr className="border-b bg-white">
                    <td className="p-3 font-medium">REFERRAL 📮</td>
                    <td className="p-3 text-gray-500">-</td>
                    <td className="p-3 text-gray-500">-</td>
                    <td className="p-3">بازپس‌گیری (ارجاع‌دهنده)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Categories System */}
        <div className="data-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <CogIcon className="h-6 w-6 text-orange-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              سیستم دسته‌بندی
            </h2>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">
              📁 دسته‌بندی چندسطحی خطاها
            </h3>
            <div className="bg-orange-50 p-6 rounded-lg">
              <ul className="space-y-2 text-sm text-gray-700">
                <li>
                  • <strong>سطح اول:</strong> دسته‌های اصلی (مثل: فنی، اداری،
                  کاربری)
                </li>
                <li>
                  • <strong>سطح دوم:</strong> زیردسته‌ها (مثل: نرم‌افزار،
                  سخت‌افزار، شبکه)
                </li>
                <li>
                  • <strong>سطح سوم و بیشتر:</strong> دسته‌بندی‌های تخصصی‌تر
                </li>
                <li>• قابلیت تعریف نامحدود زیردسته</li>
                <li>
                  • مدیریت توسط مدیر سیستم در{" "}
                  <code>/admin/ticket-categories</code>
                </li>
                <li>• امکان ویرایش، حذف و تغییر ترتیب دسته‌ها</li>
              </ul>
            </div>

            <h3 className="text-lg font-semibold text-gray-800">
              🎯 مزایای دسته‌بندی
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• تسهیل جستجو و فیلتر تیکت‌ها</li>
                <li>• آمارگیری بر اساس نوع مسائل</li>
                <li>• ارجاع هوشمند به متخصصان مربوطه</li>
              </ul>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• بهبود زمان پاسخ‌گویی</li>
                <li>• شناسایی الگوهای مسائل</li>
                <li>• گزارش‌گیری تخصصی</li>
              </ul>
            </div>
          </div>
        </div>

        {/* User Management */}
        <div className="data-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <UserGroupIcon className="h-6 w-6 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              مدیریت کاربران و دسترسی‌ها
            </h2>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              👤 سیستم کاربران
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800">
                  🏗️ ساختار سلسله‌مراتبی
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>
                    • <strong>سطوح (Levels):</strong> تعریف رده‌های سازمانی
                  </li>
                  <li>
                    • <strong>سازمان‌ها (Organizations):</strong> واحدهای
                    سازمانی
                  </li>
                  <li>
                    • <strong>نقش‌ها (Roles):</strong> وظایف و مسئولیت‌ها
                  </li>
                  <li>
                    • <strong>دسترسی‌ها (Permissions):</strong> مجوزهای عملیاتی
                  </li>
                  <li>
                    • <strong>منابع (Resources):</strong> اجزای قابل دسترسی
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800">🔐 کنترل دسترسی</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• دسترسی سطحی: کاربران به اطلاعات سطح خود و پایین‌تر</li>
                  <li>• دسترسی سازمانی: محدودیت بر اساس واحد سازمانی</li>
                  <li>• دسترسی نقش‌محور: مجوزها بر اساس نقش کاربر</li>
                  <li>• جلوگیری از عملیات روی حساب خود</li>
                </ul>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              🎭 نقش‌ها و مجوزها
            </h3>

            <div className="bg-green-50 p-6 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-green-900 mb-3">
                    📋 نقش‌های پیش‌فرض
                  </h4>
                  <ul className="space-y-2 text-sm text-green-800">
                    <li>
                      • <strong>مدیر سیستم:</strong> دسترسی کامل
                    </li>
                    <li>
                      • <strong>مدیر ارشد:</strong> مدیریت سطح بالا
                    </li>
                    <li>
                      • <strong>مدیر میانی:</strong> نظارت بر واحدها
                    </li>
                    <li>
                      • <strong>کارشناس ارشد:</strong> پردازش تیکت‌ها
                    </li>
                    <li>
                      • <strong>کارشناس:</strong> پاسخگویی اولیه
                    </li>
                    <li>
                      • <strong>کاربر عادی:</strong> ثبت درخواست
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-green-900 mb-3">
                    🔑 انواع مجوزها
                  </h4>
                  <ul className="space-y-2 text-sm text-green-800">
                    <li>
                      • <strong>Read:</strong> مشاهده اطلاعات
                    </li>
                    <li>
                      • <strong>Write:</strong> ایجاد رکورد جدید
                    </li>
                    <li>
                      • <strong>Edit:</strong> ویرایش اطلاعات موجود
                    </li>
                    <li>
                      • <strong>Delete:</strong> حذف رکوردها
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* API Endpoints */}
        <div className="data-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <CogIcon className="h-6 w-6 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              API Endpoints تیکتینگ
            </h2>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              🎫 مدیریت تیکت‌ها
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-3">
                  GET/POST Endpoints
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="bg-white p-3 rounded border-l-4 border-blue-500">
                    <div className="font-mono text-blue-800 mb-1">
                      GET /api/tickets
                    </div>
                    <div className="text-gray-600">
                      لیست تیکت‌ها با فیلتر و جستجو
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Query: page, limit, status, priority, search
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded border-l-4 border-green-500">
                    <div className="font-mono text-green-800 mb-1">
                      POST /api/tickets
                    </div>
                    <div className="text-gray-600">ایجاد تیکت جدید</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Body: title, description, categoryId, priority,
                      assignedToUserId
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded border-l-4 border-purple-500">
                    <div className="font-mono text-purple-800 mb-1">
                      GET /api/tickets/[id]
                    </div>
                    <div className="text-gray-600">جزییات کامل تیکت</div>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-lg">
                <h4 className="font-semibold text-amber-900 mb-3">
                  PATCH/DELETE Endpoints
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="bg-white p-3 rounded border-l-4 border-amber-500">
                    <div className="font-mono text-amber-800 mb-1">
                      PATCH /api/tickets/[id]
                    </div>
                    <div className="text-gray-600">بروزرسانی وضعیت تیکت</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Body: status, note
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded border-l-4 border-red-500">
                    <div className="font-mono text-red-800 mb-1">
                      DELETE /api/tickets/[id]
                    </div>
                    <div className="text-gray-600">حذف تیکت (محدود)</div>
                  </div>
                  <div className="bg-white p-3 rounded border-l-4 border-indigo-500">
                    <div className="font-mono text-indigo-800 mb-1">
                      GET /api/tickets/assignable-users
                    </div>
                    <div className="text-gray-600">کاربران قابل انتساب</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Query: roleId
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              💬 سیستم پیام‌رسانی
            </h3>

            <div className="bg-green-50 p-6 rounded-lg">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-green-900 mb-3">
                    📨 پیام‌ها
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="bg-white p-3 rounded border-l-4 border-green-500">
                      <div className="font-mono text-green-800 mb-1">
                        GET /api/tickets/[id]/messages
                      </div>
                      <div className="text-gray-600">دریافت پیام‌های تیکت</div>
                    </div>
                    <div className="bg-white p-3 rounded border-l-4 border-blue-500">
                      <div className="font-mono text-blue-800 mb-1">
                        POST /api/tickets/[id]/messages
                      </div>
                      <div className="text-gray-600">ارسال پیام جدید</div>
                      <div className="text-xs text-gray-500 mt-1">
                        Body: content, attachments[]
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-green-900 mb-3">
                    📎 پیوست‌ها
                  </h4>
                  <ul className="space-y-1 text-sm text-green-800">
                    <li>• پشتیبانی از تصاویر (JPG, PNG, GIF)</li>
                    <li>• حداکثر حجم 5MB برای هر فایل</li>
                    <li>• ذخیره در پوشه public/uploads</li>
                    <li>• URL دائمی برای دسترسی</li>
                  </ul>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              🔀 سیستم ارجاع و بازپس‌گیری
            </h3>

            <div className="bg-purple-50 p-6 rounded-lg">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold text-purple-900 mb-3">
                    👥 کاربران ارجاع
                  </h4>
                  <div className="bg-white p-3 rounded border-l-4 border-purple-500">
                    <div className="font-mono text-purple-800 mb-1 text-xs">
                      GET /api/tickets/[id]/referral-users
                    </div>
                    <div className="text-gray-600 text-sm">
                      لیست کاربران قابل ارجاع
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      محدود به نقش‌های مجاز
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-purple-900 mb-3">
                    📤 ارجاع تیکت
                  </h4>
                  <div className="bg-white p-3 rounded border-l-4 border-orange-500">
                    <div className="font-mono text-orange-800 mb-1 text-xs">
                      POST /api/tickets/[id]/refer
                    </div>
                    <div className="text-gray-600 text-sm">
                      ارجاع به کاربر جدید
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Body: toUserId, note
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-purple-900 mb-3">
                    🔄 بازپس‌گیری
                  </h4>
                  <div className="bg-white p-3 rounded border-l-4 border-teal-500">
                    <div className="font-mono text-teal-800 mb-1 text-xs">
                      POST /api/tickets/[id]/reclaim
                    </div>
                    <div className="text-gray-600 text-sm">
                      بازپس‌گیری تیکت ارجاع شده
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      فقط در وضعیت REFERRAL
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pages and Routes */}
        <div className="data-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <ChartBarIcon className="h-6 w-6 text-indigo-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              صفحات و مسیرهای سیستم
            </h2>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              🏠 صفحات اصلی
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">
                  🎫 <code>/tickets</code>
                </h4>
                <p className="text-sm text-blue-800">
                  لیست تیکت‌ها، فیلتر، جستجو و ایجاد تیکت جدید
                </p>
              </div>
              <div className="bg-cyan-50 p-4 rounded-lg">
                <h4 className="font-semibold text-cyan-900 mb-2">
                  📋 <code>/tickets/[id]</code>
                </h4>
                <p className="text-sm text-cyan-800">
                  جزییات تیکت، پیام‌رسانی، ارجاع، گردش کار و عملیات
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-2">
                  👥 <code>/users</code>
                </h4>
                <p className="text-sm text-green-800">
                  مدیریت کاربران، ایجاد، ویرایش و تخصیص نقش
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-900 mb-2">
                  🎭 <code>/roles</code>
                </h4>
                <p className="text-sm text-purple-800">
                  مدیریت نقش‌ها و تخصیص مجوزها
                </p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-semibold text-yellow-900 mb-2">
                  🏢 <code>/organizations</code>
                </h4>
                <p className="text-sm text-yellow-800">
                  مدیریت ساختار سازمانی و سلسله‌مراتب
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <h4 className="font-semibold text-red-900 mb-2">
                  🔐 <code>/permissions</code>
                </h4>
                <p className="text-sm text-red-800">
                  مدیریت دسترسی‌ها و مجوزهای سیستم
                </p>
              </div>
              <div className="bg-indigo-50 p-4 rounded-lg">
                <h4 className="font-semibold text-indigo-900 mb-2">
                  📦 <code>/resources</code>
                </h4>
                <p className="text-sm text-indigo-800">
                  مدیریت منابع و ماژول‌های سیستم
                </p>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              ⚙️ صفحات مدیریتی
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-orange-50 p-4 rounded-lg">
                <h4 className="font-semibold text-orange-900 mb-2">
                  📁 <code>/admin/ticket-categories</code>
                </h4>
                <p className="text-sm text-orange-800">
                  مدیریت دسته‌بندی چندسطحی خطاها
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">
                  📚 <code>/docs</code>
                </h4>
                <p className="text-sm text-gray-800">
                  مستندات و راهنمای استفاده از سیستم
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Setup Guide */}
        <div className="data-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              راهنمای تنظیمات
            </h2>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              🚀 تنظیم اولیه سیستم
            </h3>

            <div className="bg-red-50 p-6 rounded-lg">
              <h4 className="font-semibold text-red-900 mb-4">
                📋 مراحل راه‌اندازی
              </h4>
              <ol className="space-y-3 text-sm text-red-800">
                <li>
                  <strong>1. تنظیم دیتابیس:</strong> اجرای{" "}
                  <code>npm run db:push</code> و <code>npm run db:seed</code>
                </li>
                <li>
                  <strong>2. ورود با حساب مدیر:</strong> نام کاربری{" "}
                  <code>admin</code> و رمز <code>123456</code>
                </li>
                <li>
                  <strong>3. تعریف سطوح سازمانی:</strong> در صفحه سازمان‌ها،
                  سلسله‌مراتب را تنظیم کنید
                </li>
                <li>
                  <strong>4. ایجاد نقش‌ها:</strong> نقش‌های مورد نیاز را در{" "}
                  <code>/roles</code> تعریف کنید
                </li>
                <li>
                  <strong>5. تخصیص مجوزها:</strong> به هر نقش، مجوزهای مناسب را
                  اختصاص دهید
                </li>
                <li>
                  <strong>6. ایجاد کاربران:</strong> کاربران جدید را با نقش و
                  سازمان مناسب ایجاد کنید
                </li>
                <li>
                  <strong>7. تنظیم دسته‌بندی:</strong> دسته‌های تیکت را در{" "}
                  <code>/admin/ticket-categories</code> تعریف کنید
                </li>
              </ol>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 border-b pb-2">
              👤 نحوه دادن دسترسی "مدیریت کاربران"
            </h3>

            <div className="bg-blue-50 p-6 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-4">
                🎯 مثال: دسترسی کارشناس منطقه
              </h4>
              <ol className="space-y-3 text-sm text-blue-800">
                <li>
                  <strong>1. ایجاد منبع:</strong> در <code>/resources</code>{" "}
                  منبع <code>user_management</code> را بررسی کنید
                </li>
                <li>
                  <strong>2. تعریف مجوز:</strong> در <code>/permissions</code>{" "}
                  مجوز <code>read</code> و <code>write</code> برای{" "}
                  <code>user_management</code> ایجاد کنید
                </li>
                <li>
                  <strong>3. تخصیص به نقش:</strong> در <code>/roles</code> نقش
                  "کارشناس منطقه" را انتخاب و مجوزهای تعریف شده را اختصاص دهید
                </li>
                <li>
                  <strong>4. تخصیص نقش:</strong> در <code>/users</code> کاربر
                  مورد نظر را انتخاب و نقش "کارشناس منطقه" را برای او تعریف کنید
                </li>
                <li>
                  <strong>5. تست:</strong> کاربر پس از ورود مجدد، آیتم "مدیریت
                  کاربران" را در منو خواهد دید
                </li>
              </ol>
            </div>
          </div>
        </div>

        {/* Technical Notes */}
        <div className="data-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <CogIcon className="h-6 w-6 text-gray-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              نکات فنی و محدودیت‌ها
            </h2>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">⚡ نکات مهم</h3>
            <div className="bg-gray-50 p-6 rounded-lg">
              <ul className="space-y-2 text-sm text-gray-700">
                <li>
                  • <strong>احراز هویت:</strong> استفاده از NextAuth.js با JWT
                </li>
                <li>
                  • <strong>دیتابیس:</strong> PostgreSQL با Prisma ORM
                </li>
                <li>
                  • <strong>فرانت‌اند:</strong> Next.js 14 با App Router
                </li>
                <li>
                  • <strong>استایل:</strong> Tailwind CSS با فونت‌های فارسی
                </li>
                <li>
                  • <strong>آیکون‌ها:</strong> Heroicons برای UI
                </li>
                <li>
                  • <strong>آپلود فایل:</strong> پشتیبانی از تصاویر در تیکت‌ها
                </li>
                <li>
                  • <strong>تایم‌زون:</strong> UTC در دیتابیس، نمایش در تهران
                </li>
                <li>
                  • <strong>زبان:</strong> کلیدها انگلیسی، ترجمه در UI
                </li>
              </ul>
            </div>

            <h3 className="text-lg font-semibold text-gray-800">
              🔒 محدودیت‌های امنیتی (نسخه 2.0)
            </h3>
            <div className="bg-yellow-50 p-6 rounded-lg">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-yellow-900 mb-2">
                    🛡️ کنترل دسترسی عمومی
                  </h4>
                  <ul className="space-y-1 text-sm text-yellow-800">
                    <li>
                      • کاربران نمی‌توانند روی حساب خودشان عملیات انجام دهند
                    </li>
                    <li>• دسترسی سطحی: فقط به اطلاعات سطح خود و پایین‌تر</li>
                    <li>
                      • تیکت‌ها فقط برای افراد مرتبط (ایجادکننده، گیرنده فعلی)
                      قابل مشاهده
                    </li>
                    <li>• ارجاع تیکت تنها توسط گیرنده فعلی امکان‌پذیر</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-yellow-900 mb-2">
                    ⚡ قوانین تغییر وضعیت
                  </h4>
                  <ul className="space-y-1 text-sm text-yellow-800">
                    <li>• تغییر وضعیت RESOLVED تنها توسط ایجادکننده اصلی</li>
                    <li>
                      • تغییر وضعیت ON_HOLD تنها توسط گیرنده (نه ایجادکننده)
                    </li>
                    <li>
                      • بازپس‌گیری تیکت فقط توسط ارجاع‌دهنده در وضعیت REFERRAL
                    </li>
                    <li>
                      • تیکت‌های RESOLVED و CLOSED هیچ عملیات دیگری ندارند
                    </li>
                    <li>• لغو تیکت فقط در وضعیت‌های NEW و OPEN امکان‌پذیر</li>
                    <li>
                      • بازگشایی تیکت CANCELLED فقط توسط ایجادکننده به وضعیت NEW
                    </li>
                    <li>
                      • بستن تیکت فقط بعد از 3 روز عدم فعالیت توسط گیرنده (غیر
                      از ایجادکننده)
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-8 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            📚 برای اطلاعات بیشتر یا گزارش مشکل، با تیم پشتیبانی تماس بگیرید
          </p>
          <p className="text-xs text-gray-500 mt-2">
            آخرین بروزرسانی: {new Date().toLocaleDateString("fa-IR")}
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
