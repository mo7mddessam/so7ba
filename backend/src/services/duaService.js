import { Membership, User, Dua, DuaAmen } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { notify } from './notificationService.js';

async function getMembership(userId, groupId) {
  const m = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!m) throw httpError(404, 'Group not found');
  return m;
}

async function getDua(groupId, duaId) {
  const dua = await Dua.findOne({ where: { id: duaId, group_id: groupId } });
  if (!dua) throw httpError(404, 'Dua not found');
  return dua;
}

export async function addDua(userId, groupId, text) {
  await getMembership(userId, groupId);
  const dua = await Dua.create({ user_id: userId, group_id: groupId, text });
  return { id: dua.id, text: dua.text };
}

export async function listDuas(userId, groupId) {
  await getMembership(userId, groupId);
  const duas = await Dua.findAll({
    where: { group_id: groupId },
    include: [{ model: User, attributes: ['display_name'] }, { model: DuaAmen }],
    order: [['created_at', 'DESC']],
  });

  return duas.map((d) => ({
    id: d.id,
    user_id: d.user_id,
    name: d.User.display_name,
    text: d.text,
    amens: d.DuaAmens.length,
    said_amen: d.DuaAmens.some((a) => a.user_id === userId),
  }));
}

export async function sayAmen(userId, groupId, duaId) {
  await getMembership(userId, groupId);
  const dua = await getDua(groupId, duaId);

  const [, created] = await DuaAmen.findOrCreate({
    where: { dua_id: duaId, user_id: userId },
  });

  if (created && dua.user_id !== userId) {
    await notify(dua.user_id, 'dua_amen', { group_id: groupId, dua_id: duaId });
  }

  return { message: 'آمين' };
}

export async function deleteDua(userId, groupId, duaId) {
  const me = await getMembership(userId, groupId);
  const dua = await getDua(groupId, duaId);
  if (dua.user_id !== userId && me.role === 'member') {
    throw httpError(403, 'Not allowed');
  }
  await dua.destroy();
  return { message: 'Deleted' };
}
