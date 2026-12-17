import bcrypt from 'bcrypt';
import { randomInt } from 'node:crypto';
import { Op, fn, col, where, literal } from 'sequelize';
import sequelize from '../config/db.js';
import User from '../models/user.js';
import PasswordReset from '../models/passwordReset.js';
import { httpError } from '../utils/httpError.js';
import { sendResetCode } from './mailService.js';

const findByEmail = (email) =>
  User.findOne({ where: where(fn('lower', col('email')), email.toLowerCase()) });

const invalid = () => httpError(400, 'الكود غلط أو انتهى');

export async function forgot(email) {
  const user = await findByEmail(email);

  if (user) {
    const code = String(randomInt(100000, 1000000));
    await PasswordReset.upsert({
      user_id: user.id,
      code_hash: await bcrypt.hash(code, 10),
      expires_at: new Date(Date.now() + 10 * 60 * 1000),
      attempts: 0,
    });

    try {
      await sendResetCode(user.email, code);
    } catch (err) {
      console.error('Mail error:', err.message);
    }
  }

  return { message: 'لو الإيميل مسجل، هيوصلك كود' };
}

export async function reset(email, code, password) {
  const user = await findByEmail(email);
  if (!user) throw invalid();

  const [, rows] = await PasswordReset.update(
    { attempts: literal('attempts + 1') },
    {
      where: {
        user_id: user.id,
        attempts: { [Op.lt]: 5 },
        expires_at: { [Op.gt]: new Date() },
      },
      returning: true,
    }
  );

  const row = rows[0];
  if (!row || !(await bcrypt.compare(code, row.code_hash))) throw invalid();

  const passwordHash = await bcrypt.hash(password, 10);
  await sequelize.transaction(async (t) => {
    const deleted = await PasswordReset.destroy({
      where: { user_id: user.id, code_hash: row.code_hash },
      transaction: t,
    });
    if (!deleted) throw invalid();
    await user.update({ password_hash: passwordHash }, { transaction: t });
  });

  return { message: 'الباسورد اتغير' };
}
