import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { sendVerificationEmail } from '../utils/mailer.js';

const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60_000;

const hashCode = (userId: number, code: string) =>
  crypto
    .createHmac('sha256', env.JWT_ACCESS_SECRET)
    .update(`${userId}:${code}`)
    .digest('hex');

const generateCode = () =>
  String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');

// ကုဒ်အသစ်ထုတ်၊ သိမ်း၊ အီးမေးလ်ပို့
export async function sendCode(user: {
  id: number;
  email: string;
  name: string;
}) {
  const existing = await prisma.emailVerification.findUnique({
    where: { userId: user.id },
  });
  if (existing) {
    const wait = RESEND_COOLDOWN_MS - (Date.now() - existing.sentAt.getTime());
    if (wait > 0) {
      const seconds = Math.ceil(wait / 1000);
      throw new HttpError(
        429,
        `ကုဒ်အသစ်တောင်းဖို့ ${seconds} စက္ကန့် စောင့်ပါ`,
        { retryAfterSeconds: seconds },
      );
    }
  }

  const code = generateCode();
  const data = {
    codeHash: hashCode(user.id, code),
    expiresAt: new Date(Date.now() + env.CODE_TTL_MINUTES * 60_000),
    attempts: 0,
    sentAt: new Date(),
  };
  await prisma.emailVerification.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...data },
    update: data,
  });

  try {
    await sendVerificationEmail(user.email, user.name, code);
  } catch (err) {
    console.error('Failed to send verification email', err);
    throw new HttpError(502, 'အီးမေးလ် ပို့လို့မရပါ။ ခဏနေပြီး ပြန်ကြိုးစားပါ။');
  }
}

// ကုဒ်မှန်မမှန်စစ် (မမှန်ရင် error ပစ်)
export async function checkCode(userId: number, code: string) {
  // စစ်မယ့်အကြိမ်ရေကို အရင်ဆုံး atomic တိုး (တစ်ပြိုင်နက် ခန့်မှန်းတာကို ကာကွယ်)
  const record = await prisma.emailVerification
    .update({ where: { userId }, data: { attempts: { increment: 1 } } })
    .catch(() => null); // record မရှိရင် null

  if (!record) throw new HttpError(400, 'ကုဒ်မရှိပါ။ ကုဒ်အသစ်တောင်းပါ။');
  if (record.attempts > MAX_ATTEMPTS)
    throw new HttpError(429, 'မှားလွန်းပါပြီ။ ကုဒ်အသစ်တောင်းပါ။');
  if (record.expiresAt < new Date())
    throw new HttpError(400, 'ကုဒ်သက်တမ်းကုန်ပါပြီ။ ကုဒ်အသစ်တောင်းပါ။');

  const expected = Buffer.from(record.codeHash, 'hex');
  const actual = Buffer.from(hashCode(userId, code), 'hex');
  if (
    expected.length !== actual.length ||
    !crypto.timingSafeEqual(expected, actual)
  ) {
    throw new HttpError(400, 'ကုဒ် မမှန်ပါ');
  }
}
