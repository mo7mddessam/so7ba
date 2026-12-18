import { Op } from 'sequelize';
import { Membership, User } from '../models/index.js';
import Message from '../models/message.js';
import { httpError } from '../utils/httpError.js';
import { notify } from './notificationService.js';

const PER_MINUTE = 12;

async function requireMember(userId, groupId) {
  const m = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!m) throw httpError(404, 'Member not found');
}

const pair = (groupId, a, b) => ({
  group_id: groupId,
  [Op.or]: [
    { from_id: a, to_id: b },
    { from_id: b, to_id: a },
  ],
});

const shape = (m) => ({
  id: m.id,
  from_id: m.from_id,
  text: m.text,
  created_at: m.createdAt,
  read: Boolean(m.read_at),
});

export async function send(fromId, groupId, toId, text) {
  if (fromId === toId) throw httpError(400, 'You cannot message yourself');
  await requireMember(fromId, groupId);
  await requireMember(toId, groupId);

  const recent = await Message.count({
    where: { from_id: fromId, created_at: { [Op.gt]: new Date(Date.now() - 60_000) } },
  });
  if (recent >= PER_MINUTE) throw httpError(429, 'Too many requests');

  const m = await Message.create({ group_id: groupId, from_id: fromId, to_id: toId, text });
  const sender = await User.findByPk(fromId, { attributes: ['display_name'] });
  await notify(toId, 'message', { group_id: groupId, from: fromId, from_name: sender?.display_name });
  return shape(m);
}

export async function thread(userId, groupId, otherId) {
  await requireMember(userId, groupId);
  await requireMember(otherId, groupId);

  await Message.update(
    { read_at: new Date() },
    { where: { group_id: groupId, from_id: otherId, to_id: userId, read_at: null } }
  );
  const rows = await Message.findAll({
    where: pair(groupId, userId, otherId),
    order: [['created_at', 'DESC']],
    limit: 60,
  });
  return rows.reverse().map(shape);
}

/** One row per conversation: last message + unread count. */
export async function inbox(userId, groupId) {
  await requireMember(userId, groupId);
  const rows = await Message.findAll({
    where: { group_id: groupId, [Op.or]: [{ from_id: userId }, { to_id: userId }] },
    order: [['created_at', 'DESC']],
    limit: 300,
  });

  const byOther = new Map();
  for (const m of rows) {
    const other = m.from_id === userId ? m.to_id : m.from_id;
    const entry = byOther.get(other) || { user_id: other, last: null, unread: 0 };
    if (!entry.last) entry.last = { text: m.text, mine: m.from_id === userId, created_at: m.createdAt };
    if (m.to_id === userId && !m.read_at) entry.unread += 1;
    byOther.set(other, entry);
  }

  const users = await User.findAll({ where: { id: [...byOther.keys()] }, attributes: ['id', 'display_name'] });
  const names = Object.fromEntries(users.map((u) => [u.id, u.display_name]));
  return [...byOther.values()].map((e) => ({ ...e, name: names[e.user_id] || '—' }));
}
