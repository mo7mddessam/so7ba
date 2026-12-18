
import nodemailer from 'nodemailer';

const transporter = () =>
  nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

export async function sendMail({ to, subject, text }) {
  await transporter().sendMail({
    from: `"صحبة" <${process.env.MAIL_USER}>`,
    to,
    subject,
    text,
  });
}

export async function sendResetCode(to, code) {
  await transporter().sendMail({
    from: `"صحبة" <${process.env.MAIL_USER}>`,
    to,
    subject: 'كود تغيير الباسورد',
    html: `
      <div dir="rtl" style="font-family: sans-serif">
        <p>الكود بتاعك:</p>
        <h1 style="letter-spacing: 6px">${code}</h1>
        <p>صالح لمدة 10 دقايق. لو مش انت اللي طلبته، تجاهل الإيميل.</p>
      </div>`,
  });
}
