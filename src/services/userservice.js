import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import { httpError } from '../utils/httpError.js';
import { sendVerificationCode } from './emailVerifyService.js';

function publicUser(user) {
  return {
    id: user.id,
    display_name: user.display_name,
    email: user.email,
    gender: user.gender,
  };
}

export async function registerUser({ display_name, email, password, gender }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw httpError(409, 'Email has already been used');

  const password_hash = await bcrypt.hash(password, 12);
  const user = await User.create({ display_name, email, password_hash, gender });
  await sendVerificationCode(user);
  return publicUser(user);
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw httpError(401, 'Invalid email or password');
  }
  if (!user.email_verified_at) throw httpError(403, 'Email not verified');
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

  return { token, user: publicUser(user) };
}

export async function getUserById(id) {
  const user = await User.findByPk(id);
  if (!user) throw httpError(404, 'User not found');
  return publicUser(user);
}

export async function updateUser(
  id,
  { display_name, email, password, current_password, gender }
) {
  const user = await User.findByPk(id);
  if (!user) throw httpError(404, 'User not found');
  if (email && email !== user.email) {
    const taken = await User.findOne({ where: { email } });
    if (taken) throw httpError(409, 'Email is already registered');
    user.email = email;
  }

  if (display_name) user.display_name = display_name;

  if (gender) {
    if (user.gender && user.gender !== gender) {
      throw httpError(403, 'Gender cannot be changed once set');
    }
    user.gender = gender;
  }

  if (password) {
    const ok =
      current_password &&
      (await bcrypt.compare(current_password, user.password_hash));
    if (!ok) throw httpError(401, 'Current password is incorrect');
    user.password_hash = await bcrypt.hash(password, 12);
  }

  await user.save();
  return publicUser(user);
}

export async function deleteUser(id, password) {
  const user = await User.findByPk(id);
  if (!user) throw httpError(404, 'User not found');

  const ok = password && (await bcrypt.compare(password, user.password_hash));
  if (!ok) throw httpError(401, 'Password is incorrect');

  await user.destroy();
  return { message: 'User deleted successfully' };
}
