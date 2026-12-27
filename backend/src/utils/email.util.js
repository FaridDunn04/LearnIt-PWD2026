const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const EMAIL_COPY = {
  register: {
    subject: 'Kode Verifikasi OTP Pendaftaran LearnIt',
    heading: 'Verifikasi Email LearnIt',
    intro: 'Gunakan kode OTP berikut untuk menyelesaikan pendaftaran akun LearnIt kamu:',
  },
  reset_password: {
    subject: 'Kode OTP Reset Password LearnIt',
    heading: 'Reset Password LearnIt',
    intro: 'Gunakan kode OTP berikut untuk mengatur ulang password akun LearnIt kamu:',
  },
};

const sendOtpEmail = async (toEmail, nama, otp, purpose = 'register') => {
  const copy = EMAIL_COPY[purpose] || EMAIL_COPY.register;

  await transporter.sendMail({
    from: `"LearnIt" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: copy.subject,
    text: `Halo ${nama},\n\n${copy.intro} ${otp}\nKode ini berlaku selama 10 menit. Jangan bagikan kode ini kepada siapa pun.\n\nSalam,\nTim LearnIt`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px;">
        <h2 style="color: #1d4ed8; margin-top: 0;">${copy.heading}</h2>
        <p>Halo <strong>${nama}</strong>,</p>
        <p>${copy.intro}</p>
        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 16px; background: #f3f4f6; border-radius: 6px; margin: 20px 0;">
          ${otp}
        </div>
        <p style="color: #6b7280; font-size: 13px;">Kode ini berlaku selama <strong>10 menit</strong>. Jangan bagikan kode ini kepada siapa pun.</p>
      </div>
    `,
  });
};

module.exports = {
  sendOtpEmail,
};
