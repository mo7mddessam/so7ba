import { Membership, User } from '../models/index.js';
import QuranLog from '../models/quranLog.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';

async function today() {
  const { date } = await getPrayerTime('fajr', new Date());
  return date;
}

export async function setDone(userId, groupId, done) {
  const member = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!member) throw httpError(404, 'Group not found');

  const date = await today();
  await QuranLog.upsert(
    { group_id: groupId, user_id: userId, date, done },
    { conflictFields: ['group_id', 'user_id', 'date'] }
  );
  return { date, done };
}

export async function groupToday(userId, groupId) {
  const members = await Membership.findAll({ where: { group_id: groupId } });
  const ids = members.map((m) => m.user_id);
  if (!ids.includes(userId)) throw httpError(404, 'Group not found');

  const date = await today();
  const [users, logs] = await Promise.all([
    User.findAll({ where: { id: ids }, attributes: ['id', 'display_name'] }),
    QuranLog.findAll({ where: { group_id: groupId, user_id: ids, date, done: true } }),
  ]);
  const read = new Set(logs.map((l) => l.user_id));

  return {
    date,
    total: read.size,
    members: users.map((u) => ({ id: u.id, name: u.display_name, done: read.has(u.id) })),
  };
}
