import { Membership, User, Encouragement } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';

async function requireMember(userId, groupId) {
  const m = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!m) throw httpError(404, 'Member not found');
}

export async function send(fromId, groupId, toId, emoji) {
  await requireMember(fromId, groupId);
  await requireMember(toId, groupId);
  if (fromId === toId) throw httpError(400, 'You cannot encourage yourself');

  const { date } = await getPrayerTime('fajr', new Date());
  const [, created] = await Encouragement.findOrCreate({
    where: { group_id: groupId, from_id: fromId, to_id: toId, date },
    defaults: { emoji },
  });
  if (!created) throw httpError(409, 'Already sent today');
  return { message: 'Sent' };
}

export async function mine(userId, groupId) {
  await requireMember(userId, groupId);
  const rows = await Encouragement.findAll({
    where: { group_id: groupId, to_id: userId },
    include: [{ model: User, as: 'sender', attributes: ['display_name'] }],
    order: [['created_at', 'DESC']],
    limit: 20,
  });
  return rows.map((r) => ({ from: r.sender.display_name, emoji: r.emoji, date: r.date }));
}
