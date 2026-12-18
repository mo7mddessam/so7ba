import crypto from 'node:crypto';
import User from '../models/user.js';
import { httpError } from '../utils/httpError.js';
import { sendMail } from './mailService.js';

const hash = (code) => crypto.createHash('sha256').update(code).digest('hex');
const MAX_ATTEMPTS = 5;
const TTL_MS = 15 * 60 * 1000;

export async function sendVerificationCode(user) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');

  await user.update({
    verify_code_hash: hash(code),
    verify_expires_at: new Date(Date.now() + TTL_MS),
    verify_attempts: 0,
  });

  await sendMail({
    to: user.email,
    subject: 'كود تأكيد الإيميل - صحبة',
    text: `كودك: ${code}\nصالح لمدة ١٥ دقيقة.`,
  });
}

export async function verifyEmail(email, code) {
  const invalid = httpError(400, 'Invalid or expired code');
  const user = await User.findOne({ where: { email } });

  if (!user || user.email_verified_at || !user.verify_code_hash) throw invalid;
  if (user.verify_attempts >= MAX_ATTEMPTS || user.verify_expires_at < new Date()) {
    throw invalid;
  }

  if (hash(code) !== user.verify_code_hash) {
    await user.increment('verify_attempts');
    throw invalid;
  }

  await user.update({
    email_verified_at: new Date(),
    verify_code_hash: null,
    verify_expires_at: null,
  });
  return { message: 'Email verified' };
}

export async function resendCode(email) {
  const user = await User.findOne({ where: { email } });
  if (user && !user.email_verified_at) await sendVerificationCode(user);
  return { message: 'If the email exists, a code was sent' };
}
