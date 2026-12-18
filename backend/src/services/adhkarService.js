import { Membership, User } from '../models/index.js';
import AdhkarLog from '../models/adhkarLog.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';

async function today() {
  const { date } = await getPrayerTime('fajr', new Date());
  return date;
}

export async function setAdhkar(userId, groupId, changes) {
  const member = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!member) throw httpError(404, 'Group not found');

  const date = await today();
  const [row] = await AdhkarLog.findOrCreate({
    where: { group_id: groupId, user_id: userId, date },
  });
  await row.update(changes);

  return { date, morning: row.morning, evening: row.evening };
}

export async function groupToday(userId, groupId) {
  const members = await Membership.findAll({ where: { group_id: groupId } });
  const ids = members.map((m) => m.user_id);
  if (!ids.includes(userId)) throw httpError(404, 'Group not found');

  const date = await today();
  const [users, logs] = await Promise.all([
    User.findAll({ where: { id: ids }, attributes: ['id', 'display_name'] }),
    AdhkarLog.findAll({ where: { group_id: groupId, user_id: ids, date } }),
  ]);
  const byUser = Object.fromEntries(logs.map((l) => [l.user_id, l]));

  return {
    date,
    members: users.map((u) => ({
      id: u.id,
      name: u.display_name,
      morning: byUser[u.id]?.morning ?? false,
      evening: byUser[u.id]?.evening ?? false,
    })),
  };
}
