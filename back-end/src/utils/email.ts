import dns from 'dns/promises';
import { Resend } from 'resend';
import { env } from '../config/env.js';
import { ApiError } from './apiError.js';

let resendClient: Resend | null = null;
if (env.RESEND_API_KEY) {
  resendClient = new Resend(env.RESEND_API_KEY);
}

/**
 * Kiểm tra domain email có bản ghi MX (Mail Exchange) thật sự hay không
 */
export async function verifyEmailDomain(email: string): Promise<boolean> {
  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const domain = parts[1].toLowerCase();

  // Danh sách các domain email thông dụng luôn hợp lệ
  const trustedDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com'];
  if (trustedDomains.includes(domain)) return true;

  try {
    const mxRecords = await dns.resolveMx(domain);
    return Boolean(mxRecords && mxRecords.length > 0);
  } catch {
    return false;
  }
}

/**
 * Gửi email chứa mã OTP 6 số xác thực đăng ký tài khoản qua Resend
 */
export async function sendRegisterOTPEmail(toEmail: string, name: string, otp: string) {
  // Always log OTP to console in development for convenient testing
  if (env.NODE_ENV === 'development') {
    console.log(`\n=====================================================`);
    console.log(`🔑 [DEV MODE OTP - AutoTool.dev]`);
    console.log(`📧 Gửi tới: ${toEmail} (${name})`);
    console.log(`🔢 MÃ OTP 6 SỐ: 👉 ${otp} 👈`);
    console.log(`=====================================================\n`);
  }

  if (!resendClient) {
    if (env.NODE_ENV === 'development') {
      console.warn('⚠️ Chưa cấu hình RESEND_API_KEY, OTP được in ở log console trên.');
      return;
    }
    throw ApiError.internal('Hệ thống chưa cấu hình RESEND_API_KEY để gửi email');
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #1e293b; }
        .card { max-width: 480px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
        .logo { font-size: 22px; font-weight: 800; color: #0f172a; margin-bottom: 24px; text-align: center; }
        .logo span { color: #2563eb; }
        .otp-box { background: #eff6ff; border: 1.5px dashed #bfdbfe; border-radius: 12px; padding: 18px; text-align: center; margin: 24px 0; }
        .otp-code { font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #1d4ed8; font-family: monospace; }
        .footer { font-size: 12px; color: #64748b; text-align: center; margin-top: 24px; line-height: 1.6; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="logo">AutoTool<span>.dev</span></div>
        <h2 style="font-size: 18px; margin-bottom: 8px;">Xác thực email đăng ký tài khoản</h2>
        <p style="font-size: 14px; color: #475569; line-height: 1.5;">
          Xin chào <strong>${name}</strong>,<br/>
          Cảm ơn bạn đã đăng ký tài khoản trên nền tảng <strong>AutoTool.dev</strong>. Đây là mã OTP 6 chữ số để kích hoạt tài khoản của bạn:
        </p>
        <div class="otp-box">
          <div class="otp-code">${otp}</div>
        </div>
        <p style="font-size: 13px; color: #64748b; line-height: 1.5;">
          Mã xác thực có hiệu lực trong vòng <strong>5 phút</strong>. Tuyệt đối không chia sẻ mã này cho bất kỳ ai để đảm bảo an toàn tài khoản.
        </p>
        <div class="footer">
          Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.<br/>
          © 2026 AutoTool.dev - Nền tảng Bản quyền Phần mềm & Công cụ Tự động hóa.
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const { error } = await resendClient.emails.send({
      from: env.RESEND_FROM_EMAIL,
      to: toEmail,
      subject: `[AutoTool.dev] ${otp} là mã xác thực đăng ký của bạn`,
      html: htmlContent,
    });

    if (error) {
      console.error('❌ Resend API Error:', error);

      // Nếu lỗi do Resend chưa verify custom domain (chỉ cho gửi tới email chính của tài khoản Resend)
      if (error.message?.includes('You can only send testing emails to your own email address')) {
        if (env.NODE_ENV === 'development') {
          console.warn(
            `\n⚠️ [LƯU Ý RESEND FREE TIER]: Tài khoản Resend chưa verify Custom Domain, nên Resend chỉ gửi thư thực tế đến email chính của bạn (tonbdph51291@gmail.com).`
          );
          console.warn(`👉 Trong môi trường DEV, bạn có thể lấy mã OTP [${otp}] ở trên để tiếp tục test mà không bị gián đoạn!\n`);
          return; // Cho phép dev tiếp tục test các email khác qua OTP console
        }
        throw ApiError.badRequest(
          `Tài khoản Resend thử nghiệm chỉ cho phép gửi đến email chính (tonbdph51291@gmail.com). Để gửi đến email khác, vui lòng verify domain trên resend.com`
        );
      }

      throw ApiError.badRequest(`Không thể gửi email OTP: ${error.message}`);
    }
  } catch (err) {
    if (err instanceof ApiError) throw err;
    console.error('❌ Lỗi gửi email qua Resend:', err);
    throw ApiError.internal('Lỗi dịch vụ gửi email xác thực');
  }
}
