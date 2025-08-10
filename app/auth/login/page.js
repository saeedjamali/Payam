"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  TicketIcon,
  UserIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import {
  ChatBubbleLeftRightIcon as ChatBubbleLeftRightIconSolid,
  TicketIcon as TicketIconSolid,
} from "@heroicons/react/24/solid";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        username: formData.username,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("ورود موفقیت‌آمیز بود");

        // بررسی session برای هدایت کاربر
        const session = await getSession();
        if (session?.user) {
          // هدایت بر اساس نقش کاربر
          const hasSystemAdminRole = session.user.roles?.some(
            (role) => role.code === "system_admin"
          );

          if (hasSystemAdminRole) {
            router.push("/admin");
          } else {
            router.push("/dashboard");
          }
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error("خطا در ورود به سیستم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-100 flex flex-col lg:flex-row overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center">
        <div className="flex items-center justify-center mb-2">
          <TicketIconSolid className="h-8 w-8 ml-2" />
          <h1 className="text-2xl font-bold">سیستم پیام</h1>
        </div>
        <p className="text-blue-100 text-sm">مدیریت تیکت‌ها و پیام‌های شما</p>
      </div>

      {/* Left Side - Illustration */}
      <div className="hidden lg:flex lg:flex-1 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700"></div>
        <div className="absolute inset-0 bg-black/10"></div>

        {/* Decorative Elements */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-32 right-16 w-24 h-24 bg-white/20 rounded-full blur-lg"></div>
        <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-white/15 rounded-full blur-md"></div>

        <div className="relative z-10 flex flex-col items-center justify-center px-8 py-12 text-white h-full w-full max-w-2xl mx-auto">
          {/* Main Illustration */}
          <div className="mb-8 flex items-center justify-center">
            <div className="relative">
              {/* Background Circle */}
              <div className="w-64 h-64 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/20">
                {/* Ticket and Message Icons */}
                <div className="relative">
                  <div className="absolute -top-8 -left-8 animate-bounce">
                    <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <TicketIconSolid className="h-8 w-8 text-white" />
                    </div>
                  </div>
                  <div className="absolute -bottom-6 -right-6 animate-pulse">
                    <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <EnvelopeIcon className="h-7 w-7 text-white" />
                    </div>
                  </div>
                  <div className="absolute -top-4 right-8 animate-bounce delay-300">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <ChatBubbleLeftRightIconSolid className="h-6 w-6 text-white" />
                    </div>
                  </div>

                  {/* Central Icon */}
                  <div className="w-32 h-32 bg-white/30 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/30">
                    <SparklesIcon className="h-16 w-16 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Text Content */}
          <div className="text-center max-w-lg mx-auto">
            <h1 className="text-4xl font-bold mb-4 leading-tight">
              سیستم مدیریت پیام
            </h1>
            <p className="text-xl text-white/90 mb-6 leading-relaxed">
              مدیریت تیکت‌ها و پیام‌های شما با سادگی و کارایی
            </p>
            <div className="space-y-3 text-white/80">
              <div className="flex items-center justify-center gap-3">
                <TicketIcon className="h-5 w-5" />
                <span>مدیریت تیکت‌های پشتیبانی</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <ChatBubbleLeftRightIcon className="h-5 w-5" />
                <span>تبادل پیام‌های سریع</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <EnvelopeIcon className="h-5 w-5" />
                <span>پیگیری درخواست‌ها</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 lg:p-12 min-h-screen lg:min-h-full">
        <div className="w-full max-w-md mx-auto flex flex-col justify-center">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                <TicketIconSolid className="h-8 w-8 text-white" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">خوش آمدید</h2>
            <p className="text-gray-600">
              برای ادامه، وارد حساب کاربری خود شوید
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                نام کاربری
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  placeholder="نام کاربری، ایمیل یا شماره تلفن"
                  value={formData.username}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                رمز عبور
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <LockClosedIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  className="block w-full pr-10 pl-12 py-3 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  placeholder="رمز عبور خود را وارد کنید"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 left-0 pl-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="remember-me"
                  className="mr-2 block text-sm text-gray-700"
                >
                  مرا به خاطر بسپار
                </label>
              </div>
              <Link
                href="/auth/forgot-password"
                className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200"
              >
                فراموشی رمز عبور؟
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                  در حال ورود...
                </div>
              ) : (
                <div className="flex items-center">
                  <span>ورود به سیستم</span>
                  <SparklesIcon className="mr-2 h-5 w-5" />
                </div>
              )}
            </button>

            {/* Register Link */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                حساب کاربری ندارید؟{" "}
                <Link
                  href="/auth/register"
                  className="font-medium text-blue-600 hover:text-blue-800 transition-colors duration-200"
                >
                  ثبت نام کنید
                </Link>
              </p>
            </div>

            {/* Test Account Info */}
            {/* <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center ml-3">
                  <UserIcon className="h-4 w-4 text-blue-600" />
                </div>
                <h3 className="text-sm font-semibold text-blue-900">
                  🚀 حساب کاربری تست
                </h3>
              </div>
              <div className="space-y-2 text-xs text-blue-800">
                <div className="flex justify-between items-center bg-white/50 rounded-lg p-2">
                  <span className="font-medium">نام کاربری:</span>
                  <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">
                    admin
                  </code>
                </div>
                <div className="flex justify-between items-center bg-white/50 rounded-lg p-2">
                  <span className="font-medium">رمز عبور:</span>
                  <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">
                    123456
                  </code>
                </div>
                <p className="text-center text-blue-700 mt-3 font-medium">
                  ✨ برای تست سیستم از این اطلاعات استفاده کنید
                </p>
              </div>
            </div> */}
          </form>
        </div>
      </div>
    </div>
  );
}
