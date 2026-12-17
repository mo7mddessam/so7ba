import { Membership, User } from '../models/index.js';
import ChallengeLog from '../models/challengeLog.js';
import { httpError } from '../utils/httpError.js';
import { fastingDay } from '../utils/fastingDay.js';
import { getPrayerTime } from './prayerTimes.js';
import { SUNNAH_FAST_POINTS, OTHER_FAST_POINTS } from '../constants/challenges.js';

async function today() {
  const { date } = await getPrayerTime('fajr', new Date());
  return date;
}

function pointsFor(fasting, date) {
  if (!fasting) return 0;

  const kind = fastingDay(date);
  if (kind === 'forbidden') throw httpError(400, 'النهارده يوم منهي عن صيامه');
  if (kind === 'ramadan') throw httpError(400, 'رمضان صيامه فرض، مش من التحديات');

  if (fasting === 'qadaa') return 0;
  return kind === 'sunnah' ? SUNNAH_FAST_POINTS : OTHER_FAST_POINTS;
}

export async function save(userId, groupId, body) {
  const member = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!member) throw httpError(404, 'Group not found');

  const date = await today();
  const changes = {};
  if (body.fasting !== undefined) {
    changes.fasting = body.fasting;
    changes.fasting_points = pointsFor(body.fasting, date);
  }
  if (body.sadaqa !== undefined) changes.sadaqa = body.sadaqa;

  const [row] = await ChallengeLog.findOrCreate({
    where: { group_id: groupId, user_id: userId, date },
  });
  await row.update(changes);

  return { date, fasting: row.fasting, points: row.fasting_points, sadaqa: row.sadaqa };
}

export async function groupToday(userId, groupId) {
  const members = await Membership.findAll({ where: { group_id: groupId } });
  const ids = members.map((m) => m.user_id);
  if (!ids.includes(userId)) throw httpError(404, 'Group not found');

  const date = await today();
  const [users, logs] = await Promise.all([
    User.findAll({ where: { id: ids }, attributes: ['id', 'display_name'] }),
    ChallengeLog.findAll({ where: { group_id: groupId, user_id: ids, date } }),
  ]);
  const byUser = Object.fromEntries(logs.map((l) => [l.user_id, l]));

  return {
    date,
    day: fastingDay(date),
    mine: {
      fasting: byUser[userId]?.fasting ?? null,
      sadaqa: byUser[userId]?.sadaqa ?? false,
    },
    members: users.map((u) => ({
      id: u.id,
      name: u.display_name,
      fasted: byUser[u.id]?.fasting === 'tatawu',
      sadaqa: byUser[u.id]?.sadaqa ?? false,
    })),
  };
}
