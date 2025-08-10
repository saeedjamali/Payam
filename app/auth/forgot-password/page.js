"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1); // 1: درخواست کد، 2: وارد کردن کد و رمز جدید
  const [loading, setLoading] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const router = useRouter();

  // مرحله اول: درخواست کد بازیابی
  const handleRequestCode = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        setMaskedPhone(data.maskedPhone);
        setStep(2);
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      console.error("Request code error:", error);
      toast.error("خطا در ارسال درخواست");
    } finally {
      setLoading(false);
    }
  };

  // مرحله دوم: تایید کد و تغییر رمز عبور
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("رمز عبور و تایید آن یکسان نیستند");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("رمز عبور باید حداقل 6 کاراکتر باشد");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier,
          resetCode,
          newPassword,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        setTimeout(() => {
          router.push("/auth/login");
        }, 2000);
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      console.error("Reset password error:", error);
      toast.error("خطا در تغییر رمز عبور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
            {step === 1 ? "فراموشی رمز عبور" : "تغییر رمز عبور"}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {step === 1 ? (
              <>
                یا{" "}
                <Link
                  href="/auth/login"
                  className="font-medium text-primary-600 hover:text-primary-500"
                >
                  بازگشت به صفحه ورود
                </Link>
              </>
            ) : (
              `کد تایید به شماره ${maskedPhone} ارسال شد`
            )}
          </p>
        </div>

        {step === 1 ? (
          // مرحله اول: درخواست کد
          <form className="mt-8 space-y-6" onSubmit={handleRequestCode}>
            <div>
              <label
                htmlFor="identifier"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                شماره تلفن، ایمیل یا نام کاربری
              </label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                required
                className="input"
                placeholder="شماره تلفن، ایمیل یا نام کاربری خود را وارد کنید"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={loading}
              />
              <p className="mt-2 text-xs text-gray-500">
                کد بازیابی رمز عبور به شماره تلفن یا ایمیل شما ارسال خواهد شد
              </p>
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
                    در حال ارسال...
                  </div>
                ) : (
                  "ارسال کد بازیابی"
                )}
              </button>
            </div>
          </form>
        ) : (
          // مرحله دوم: تایید کد و تغییر رمز
          <form className="mt-8 space-y-6" onSubmit={handleResetPassword}>
            <div>
              <label
                htmlFor="resetCode"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                کد بازیابی
              </label>
              <input
                id="resetCode"
                name="resetCode"
                type="text"
                required
                maxLength={6}
                className="input text-center text-lg tracking-widest"
                placeholder="کد 6 رقمی"
                value={resetCode}
                onChange={(e) =>
                  setResetCode(e.target.value.replace(/\D/g, ""))
                }
                disabled={loading}
              />
              <p className="mt-2 text-xs text-gray-500">
                کد ارسال شده را وارد کنید (معتبر تا 10 دقیقه)
              </p>
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                رمز عبور جدید
              </label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                required
                className="input"
                placeholder="رمز عبور جدید خود را وارد کنید"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                تایید رمز عبور جدید
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="input"
                placeholder="رمز عبور جدید را دوباره وارد کنید"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="flex space-x-3 space-x-reverse">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="btn-secondary h-12 flex-1 text-base"
                disabled={loading}
              >
                بازگشت
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary h-12 flex-1 text-base"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                    در حال تغییر...
                  </div>
                ) : (
                  "تغییر رمز عبور"
                )}
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={handleRequestCode}
                className="text-sm text-primary-600 hover:text-primary-500 disabled:opacity-50"
                disabled={loading}
              >
                ارسال مجدد کد بازیابی
              </button>
            </div>
          </form>
        )}

        {/* راهنما */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm font-medium text-blue-800 mb-2">راهنما:</h3>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• کد بازیابی تا 10 دقیقه معتبر است</li>
            <li>• رمز عبور جدید باید حداقل 6 کاراکتر باشد</li>
            <li>• پس از تغییر رمز، تمام جلسات فعال پایان می‌یابد</li>
            <li>• در صورت عدم دریافت پیامک، ارسال مجدد کنید</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
