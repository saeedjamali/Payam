import axios from "axios";

const KAVENEGAR_API_KEY = process.env.KAVENEGAR_API_KEY;
const KAVENEGAR_SENDER = process.env.KAVENEGAR_SENDER || "10008663";
const KAVENEGAR_BASE_URL = "https://api.kavenegar.com/v1";

class SMSService {
  constructor() {
    if (!KAVENEGAR_API_KEY) {
      console.warn(
        "Kavenegar API key not found. SMS functionality will be disabled."
      );
    }
  }

  /**
   * ارسال پیامک ساده
   * @param {string} receptor شماره تلفن گیرنده
   * @param {string} message متن پیامک
   * @returns {Promise<Object>} نتیجه ارسال
   */
  async sendSMS(receptor, message) {
    if (!KAVENEGAR_API_KEY) {
      throw new Error("SMS service is not configured");
    }

    try {
      const response = await axios.post(
        `${KAVENEGAR_BASE_URL}/${KAVENEGAR_API_KEY}/sms/send.json`,
        {
          receptor,
          sender: KAVENEGAR_SENDER,
          message,
        }
      );

      return {
        success: true,
        data: response.data,
        messageId: response.data.return?.entries?.[0]?.messageid,
      };
    } catch (error) {
      console.error(
        "SMS sending error:",
        error.response?.data || error.message
      );
      return {
        success: false,
        error: error.response?.data?.return?.message || error.message,
      };
    }
  }

  /**
   * ارسال کد تایید برای فراموشی رمز عبور
   * @param {string} phone شماره تلفن
   * @param {string} code کد تایید
   * @returns {Promise<Object>} نتیجه ارسال
   */
  async sendPasswordResetCode(phone, code) {
    const message = `کد بازیابی رمز عبور شما در سیستم پیام: ${code}
این کد تا 10 دقیقه معتبر است.
در صورت عدم درخواست، این پیام را نادیده بگیرید.`;

    return await this.sendSMS(phone, message);
  }

  /**
   * ارسال کد تایید برای تایید شماره تلفن
   * @param {string} phone شماره تلفن
   * @param {string} code کد تایید
   * @returns {Promise<Object>} نتیجه ارسال
   */
  async sendPhoneVerificationCode(phone, code) {
    const message = `کد تایید شماره تلفن شما در سیستم پیام: ${code}
این کد تا 5 دقیقه معتبر است.`;

    return await this.sendSMS(phone, message);
  }

  /**
   * ارسال اطلاع رسانی ورود جدید
   * @param {string} phone شماره تلفن
   * @param {string} deviceInfo اطلاعات دستگاه
   * @param {string} loginTime زمان ورود
   * @returns {Promise<Object>} نتیجه ارسال
   */
  async sendLoginNotification(phone, deviceInfo, loginTime) {
    const message = `ورود جدید به حساب کاربری شما در سیستم پیام:
زمان: ${loginTime}
دستگاه: ${deviceInfo}
در صورت عدم اطلاع، سریعاً رمز عبور خود را تغییر دهید.`;

    return await this.sendSMS(phone, message);
  }

  /**
   * تولید کد تصادفی
   * @param {number} length طول کد (پیش‌فرض: 6)
   * @returns {string} کد تصادفی
   */
  generateRandomCode(length = 6) {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    return Math.floor(Math.random() * (max - min + 1) + min).toString();
  }

  /**
   * بررسی اعتبار شماره تلفن ایرانی
   * @param {string} phone شماره تلفن
   * @returns {boolean} آیا شماره معتبر است یا نه
   */
  isValidIranianPhone(phone) {
    // حذف فاصله‌ها و خط تیره‌ها
    const cleanPhone = phone.replace(/[\s-]/g, "");

    // الگوهای معتبر شماره تلفن ایرانی
    const patterns = [
      /^09[0-9]{9}$/, // 09xxxxxxxxx
      /^\+989[0-9]{9}$/, // +989xxxxxxxxx
      /^00989[0-9]{9}$/, // 00989xxxxxxxxx
      /^989[0-9]{9}$/, // 989xxxxxxxxx
    ];

    return patterns.some((pattern) => pattern.test(cleanPhone));
  }

  /**
   * نرمال‌سازی شماره تلفن ایرانی
   * @param {string} phone شماره تلفن
   * @returns {string} شماره نرمال‌شده
   */
  normalizeIranianPhone(phone) {
    // حذف فاصله‌ها و خط تیره‌ها
    let cleanPhone = phone.replace(/[\s-]/g, "");

    // تبدیل به فرمت استاندارد 09xxxxxxxxx
    if (cleanPhone.startsWith("+98")) {
      cleanPhone = "0" + cleanPhone.substring(3);
    } else if (cleanPhone.startsWith("0098")) {
      cleanPhone = "0" + cleanPhone.substring(4);
    } else if (cleanPhone.startsWith("98")) {
      cleanPhone = "0" + cleanPhone.substring(2);
    }

    return cleanPhone;
  }
}

export default new SMSService();
