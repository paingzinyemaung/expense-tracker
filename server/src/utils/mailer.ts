import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter =
  env.SMTP_USER && env.SMTP_PASS
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      })
    : null;

const ESC: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c] ?? c);

export async function sendVerificationEmail(
  to: string,
  name: string,
  code: string,
) {
  if (!transporter) {
    if (env.NODE_ENV === 'production')
      throw new Error('SMTP is not configured');
    console.log(`[dev] verification code for ${to}: ${code}`);
    return;
  }
  const minutes = env.CODE_TTL_MINUTES;
  await transporter.sendMail({
    from: `"Expense Tracker" <${env.SMTP_USER}>`,
    to,
    subject: `Expense Tracker အတည်ပြုကုဒ်: ${code}`,
    text: `မင်္ဂလာပါ ${name}၊\n\nသင့်အတည်ပြုကုဒ်: ${code}\n\nဒီကုဒ်ကို ${minutes} မိနစ်အတွင်း ထည့်ပါ။ ကိုယ်တိုင်မတောင်းခဲ့ရင် ဒီစာကို လျစ်လျူရှုပါ။`,
    html: `<p>မင်္ဂလာပါ ${escapeHtml(name)}၊</p><p>သင့်အတည်ပြုကုဒ်</p><p style="font-size:32px;font-weight:700;letter-spacing:6px">${code}</p><p>ဒီကုဒ်ကို ${minutes} မိနစ်အတွင်း ထည့်ပါ။ ကိုယ်တိုင်မတောင်းခဲ့ရင် ဒီစာကို လျစ်လျူရှုပါ။</p>`,
  });
}
