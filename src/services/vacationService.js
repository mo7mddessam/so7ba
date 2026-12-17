import { Op } from 'sequelize';
import { Group, Membership, Vacation } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';

async function getMembership(userId, groupId) {
  const m = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!m) throw httpError(404, 'Group not found');
  return m;
}

async function requireAdmin(userId, groupId) {
  const m = await getMembership(userId, groupId);
  if (m.role === 'member') throw httpError(403, 'Admins only');
}

function shiftDay(date, days) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function today() {
  const { date } = await getPrayerTime('fajr', new Date());
  return date;
}

const findActive = (userId, groupId, date) =>
  Vacation.findOne({
    where: { user_id: userId, group_id: groupId, end_date: { [Op.gte]: date } },
  });

export async function startVacation(userId, groupId, days) {
  await getMembership(userId, groupId);
  const group = await Group.findByPk(groupId);
  if (days > group.max_vacation_days) {
    throw httpError(400, `Max vacation is ${group.max_vacation_days} days`);
  }

  const start = await today();
  if (await findActive(userId, groupId, start)) {
    throw httpError(409, 'You already have an active vacation');
  }

  const v = await Vacation.create({
    user_id: userId,
    group_id: groupId,
    start_date: start,
    end_date: shiftDay(start, days - 1),
  });
  return { start_date: v.start_date, end_date: v.end_date };
}

async function endVacation(userId, groupId) {
  const date = await today();
  const v = await findActive(userId, groupId, date);
  if (!v) throw httpError(404, 'No active vacation');

  if (v.start_date >= date) await v.destroy();
  else await v.update({ end_date: shiftDay(date, -1) });

  return { message: 'Vacation ended' };
}

export async function endMyVacation(userId, groupId) {
  await getMembership(userId, groupId);
  return endVacation(userId, groupId);
}

export async function cancelVacation(adminId, groupId, targetId) {
  await requireAdmin(adminId, groupId);
  return endVacation(targetId, groupId);
}

export async function setMaxDays(userId, groupId, max) {
  await requireAdmin(userId, groupId);
  await Group.update({ max_vacation_days: max }, { where: { id: groupId } });
  return { max_vacation_days: max };
}
