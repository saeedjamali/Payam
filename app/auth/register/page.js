"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    nationalCode: "",
    password: "",
    confirmPassword: "",
  });
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const { username, phone, firstName, lastName, password, confirmPassword } =
      formData;

    if (!username || !phone || !firstName || !lastName || !password) {
      toast.error("لطفاً تمام فیلدهای الزامی را پر کنید");
      return false;
    }

    if (password !== confirmPassword) {
      toast.error("رمز عبور و تایید آن یکسان نیستند");
      return false;
    }

    if (password.length < 6) {
      toast.error("رمز عبور باید حداقل 6 کاراکتر باشد");
      return false;
    }

    // بررسی فرمت شماره تلفن
    const phoneRegex = /^09[0-9]{9}$/;
    if (!phoneRegex.test(phone)) {
      toast.error("شماره تلفن باید با 09 شروع شود و 11 رقم باشد");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("ثبت نام با موفقیت انجام شد");
        setTimeout(() => {
          router.push("/auth/login");
        }, 2000);
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      console.error("Register error:", error);
      toast.error("خطا در ثبت نام");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
            ثبت نام در سیستم پیام
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            یا{" "}
            <Link
              href="/auth/login"
              className="font-medium text-primary-600 hover:text-primary-500"
            >
              وارد حساب کاربری خود شوید
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* نام کاربری */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                نام کاربری *
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="input"
                placeholder="نام کاربری منحصر به فرد"
                value={formData.username}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            {/* نام و نام خانوادگی */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  نام *
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  className="input"
                  placeholder="نام"
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  نام خانوادگی *
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  className="input"
                  placeholder="نام خانوادگی"
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            {/* شماره تلفن */}
            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                شماره تلفن *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                className="input"
                placeholder="09123456789"
                value={formData.phone}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            {/* ایمیل */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                ایمیل (اختیاری)
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="input"
                placeholder="example@domain.com"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            {/* کد ملی */}
            <div>
              <label
                htmlFor="nationalCode"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                کد ملی (اختیاری)
              </label>
              <input
                id="nationalCode"
                name="nationalCode"
                type="text"
                maxLength={10}
                className="input"
                placeholder="کد ملی 10 رقمی"
                value={formData.nationalCode}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            {/* رمز عبور */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                رمز عبور *
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="input"
                placeholder="حداقل 6 کاراکتر"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            {/* تایید رمز عبور */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                تایید رمز عبور *
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="input"
                placeholder="رمز عبور را دوباره وارد کنید"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          {/* قوانین */}
          <div className="flex items-center">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              required
              className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-600"
              disabled={loading}
            />
            <label htmlFor="terms" className="mr-2 block text-sm text-gray-900">
              با قوانین و مقررات سیستم موافقم
            </label>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary h-12 w-full text-base"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                  در حال ثبت نام...
                </div>
              ) : (
                "ثبت نام"
              )}
            </button>
          </div>

          {/* راهنما */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-sm font-medium text-blue-800 mb-2">
              نکات مهم:
            </h3>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• فیلدهای ستاره‌دار (*) الزامی هستند</li>
              <li>• نام کاربری باید منحصر به فرد باشد</li>
              <li>• شماره تلفن برای تایید هویت استفاده می‌شود</li>
              <li>• رمز عبور باید حداقل 6 کاراکتر باشد</li>
              <li>• پس از ثبت نام، نقش‌ها توسط مدیر تخصیص داده می‌شود</li>
            </ul>
          </div>
        </form>
      </div>
    </div>
  );
}
