import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { fn, col, where } from 'sequelize';
import User from '../models/user.js';
import { httpError } from '../utils/httpError.js';

const client = new OAuth2Client();
const randomHash = () => bcrypt.hash(randomBytes(32).toString('hex'), 12);

export async function googleLogin(idToken) {
  if (!process.env.GOOGLE_CLIENT_ID) throw httpError(500, 'GOOGLE_CLIENT_ID missing');

  let p;
  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    p = ticket.getPayload();
  } catch {
    throw httpError(401, 'Invalid Google token');
  }
  if (!p.email_verified) throw httpError(401, 'Email not verified');

  const email = p.email.toLowerCase();
  let user = await User.findOne({ where: { google_id: p.sub } });

  if (!user) {
    user = await User.findOne({ where: where(fn('lower', col('email')), email) });

    if (user) {
      if (!email.endsWith('@gmail.com') && !p.hd) {
        throw httpError(409, 'Login with your password');
      }
      await user.update({
        google_id: p.sub,
        password_hash: await randomHash(),
        email_verified_at: user.email_verified_at ?? new Date(),
      });
    } else {
      user = await User.create({
        email,
        google_id: p.sub,
        display_name: (p.name || email.split('@')[0]).slice(0, 50),
        password_hash: await randomHash(),
        email_verified_at: new Date(),
      });
    }
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  return { token, user: { id: user.id, display_name: user.display_name, email: user.email } };
}
