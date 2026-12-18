import { Op } from 'sequelize';
import sequelize from '../config/db.js';
import { Group, Membership, User, PrayerLog } from '../models/index.js';
import Buddy from '../models/buddy.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';
import { notify } from './notificationService.js';

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

async function memberIds(groupId, transaction) {
  const rows = await Membership.findAll({ where: { group_id: groupId }, transaction });
  return rows.map((m) => m.user_id);
}

const between = (a, b) => ({
  [Op.or]: [
    { requester_id: a, receiver_id: b },
    { requester_id: b, receiver_id: a },
  ],
});

function locked(userId, otherId, groupId, fn) {
  return sequelize.transaction(async (t) => {
    await Group.findByPk(groupId, { transaction: t, lock: t.LOCK.UPDATE });

    const ids = await memberIds(groupId, t);
    if (!ids.includes(userId)) throw httpError(404, 'Group not found');
    if (!ids.includes(otherId)) throw httpError(404, 'Member not found');

    await Buddy.destroy({
      where: {
        group_id: groupId,
        [Op.or]: [
          { requester_id: { [Op.notIn]: ids } },
          { receiver_id: { [Op.notIn]: ids } },
        ],
      },
      transaction: t,
    });

    const taken = await Buddy.findOne({
      where: {
        group_id: groupId,
        status: 'accepted',
        [Op.or]: [
          { requester_id: { [Op.in]: [userId, otherId] } },
          { receiver_id: { [Op.in]: [userId, otherId] } },
        ],
      },
      transaction: t,
    });
    if (taken) throw httpError(409, 'One of you already has a buddy');

    return fn(t);
  });
}

export async function request(userId, groupId, otherId) {
  if (userId === otherId) throw httpError(400, 'You cannot be your own buddy');

  const result = await locked(userId, otherId, groupId, async (t) => {
    const exists = await Buddy.findOne({
      where: { group_id: groupId, ...between(userId, otherId) },
      transaction: t,
    });
    if (exists) throw httpError(409, 'Request already exists');

    await Buddy.create(
      { group_id: groupId, requester_id: userId, receiver_id: otherId },
      { transaction: t }
    );
    return { message: 'Request sent' };
  });

  await notify(otherId, 'buddy_request', { group_id: groupId, from: userId });
  return result;
}

export async function accept(userId, groupId, otherId) {
  const result = await locked(userId, otherId, groupId, async (t) => {
    const [count] = await Buddy.update(
      { status: 'accepted' },
      {
        where: { group_id: groupId, requester_id: otherId, receiver_id: userId, status: 'pending' },
        transaction: t,
      }
    );
    if (!count) throw httpError(404, 'Request not found');
    return { message: 'Accepted' };
  });

  await notify(otherId, 'buddy_accepted', { group_id: groupId, by: userId });
  return result;
}

export async function remove(userId, groupId, otherId) {
  const count = await Buddy.destroy({
    where: { group_id: groupId, ...between(userId, otherId) },
  });
  if (!count) throw httpError(404, 'Buddy not found');
  return { message: 'Removed' };
}

export async function get(userId, groupId) {
  const ids = await memberIds(groupId);
  if (!ids.includes(userId)) throw httpError(404, 'Group not found');

  const rows = (
    await Buddy.findAll({
      where: {
        group_id: groupId,
        [Op.or]: [{ requester_id: userId }, { receiver_id: userId }],
      },
    })
  ).filter((r) => ids.includes(r.requester_id) && ids.includes(r.receiver_id));

  const otherOf = (r) => (r.requester_id === userId ? r.receiver_id : r.requester_id);
  const users = await User.findAll({
    where: { id: rows.map(otherOf) },
    attributes: ['id', 'display_name'],
  });
  const names = Object.fromEntries(users.map((u) => [u.id, u.display_name]));
  const person = (r) => ({ id: otherOf(r), name: names[otherOf(r)] });

  const active = rows.find((r) => r.status === 'accepted');
  let buddy = null;

  if (active) {
    const { date } = await getPrayerTime('fajr', new Date());
    const logs = await PrayerLog.findAll({ where: { user_id: otherOf(active), date } });
    const done = new Set(logs.filter((l) => l.status !== 'missed').map((l) => l.prayer));
    buddy = {
      ...person(active),
      today: Object.fromEntries(PRAYERS.map((p) => [p, done.has(p)])),
    };
  }

  const pending = rows.filter((r) => r.status === 'pending');
  return {
    buddy,
    incoming: pending.filter((r) => r.receiver_id === userId).map(person),
    outgoing: pending.filter((r) => r.requester_id === userId).map(person),
  };
}
