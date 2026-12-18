import { Notification } from '../models/index.js';
import { httpError } from '../utils/httpError.js';

export async function notify(userId, type, data = {}) {
  try {
    await Notification.create({ user_id: userId, type, data });
  } catch (err) {
    console.error('notify failed:', err.message);
  }
}

export async function listNotifications(userId) {
  const items = await Notification.findAll({
    where: { user_id: userId },
    order: [['created_at', 'DESC']],
    limit: 50,
  });
  return {
    unread: items.filter((n) => !n.read_at).length,
    items: items.map((n) => ({
      id: n.id,
      type: n.type,
      data: n.data,
      read: Boolean(n.read_at),
      created_at: n.createdAt,
    })),
  };
}

export async function markRead(userId, id) {
  const n = await Notification.findOne({ where: { id, user_id: userId } });
  if (!n) throw httpError(404, 'Notification not found');
  if (!n.read_at) await n.update({ read_at: new Date() });
  return { message: 'Read' };
}

export async function markAllRead(userId) {
  await Notification.update(
    { read_at: new Date() },
    { where: { user_id: userId, read_at: null } }
  );
  return { message: 'All read' };
}
