import { PrayerLog, Membership, User } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';

const EDIT_WINDOW_MS = 10 * 60 * 1000;
const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

function buildData({ status, reason, reason_note }) {
  if (status === 'jamaa' || status === 'excused') {
    return { status, reason: null, reason_note: null };
  }
  if (status === 'qadaa' && !reason) return { status };
  return { status, reason, reason_note: reason === 'other' ? reason_note : null };
}

export async function logPrayer(userId, body) {
  const { prayer, status } = body;

  if (status === 'excused') {
    const user = await User.findByPk(userId);
    if (user.gender !== 'female') throw httpError(409, 'الاختيار ده للبنات بس');
  }

  const now = new Date();
  const { date } = await getPrayerTime(prayer, now);

  const existing = await PrayerLog.findOne({ where: { user_id: userId, date, prayer } });
  const correcting = existing && now - existing.createdAt <= EDIT_WINDOW_MS;
  const { started, ended } = await getPrayerTime(prayer, correcting ? existing.createdAt : now);

  if (!started) throw httpError(409, 'وقت الصلاة لسه مجاش');
  if (ended && ['jamaa', 'alone'].includes(status)) {
    throw httpError(409, 'وقتها خلص، سجلها قضا أو فاتتني');
  }
  if (!ended && ['qadaa', 'missed'].includes(status)) {
    throw httpError(409, 'وقتها لسه مخلصش');
  }

  if (!existing) {
    return PrayerLog.create({ user_id: userId, date, prayer, ...buildData(body) });
  }

  const makingUp = existing.status === 'missed' && status === 'qadaa';
  if (!correcting && !makingUp) throw httpError(409, 'وقت التعديل خلص');

  return existing.update(buildData(body));
}

export async function getToday(userId) {
  const now = new Date();
  const { date } = await getPrayerTime('fajr', now);
  const logs = await PrayerLog.findAll({ where: { user_id: userId, date } });

  const prayers = [];
  for (const prayer of PRAYERS) {
    const { started, ended } = await getPrayerTime(prayer, now);
    const log = logs.find((l) => l.prayer === prayer);

    let time = 'upcoming';
    if (started) time = ended ? 'ended' : 'now';

    prayers.push({
      prayer,
      time,
      status: log?.status ?? null,
      reason: log?.reason ?? null,
      reason_note: log?.reason_note ?? null,
    });
  }

  return { date, prayers };
}

export async function getGroupToday(userId, groupId) {
  const isMember = await Membership.findOne({
    where: { user_id: userId, group_id: groupId },
  });
  if (!isMember) throw httpError(403, 'إنت مش عضو في الجروب ده');

  const memberships = await Membership.findAll({ where: { group_id: groupId } });
  const ids = memberships.map((m) => m.user_id);

  const users = await User.findAll({
    where: { id: ids },
    attributes: ['id', 'display_name', 'gender'],
  });
  const { date } = await getPrayerTime('fajr', new Date());
  const logs = await PrayerLog.findAll({ where: { user_id: ids, date } });

  const members = users.map((u) => ({
    id: u.id,
    name: u.display_name,
    prayers: Object.fromEntries(
      PRAYERS.map((p) => {
        const log = logs.find((l) => l.user_id === u.id && l.prayer === p);
        // Privacy: other members only learn WHETHER a prayer was recorded,
        // never how (jamaa / alone / qadaa / missed / excused).
        const recorded = ['jamaa', 'alone', 'qadaa', 'excused'].includes(log?.status);
        return [p, recorded ? 'prayed' : null];
      })
    ),
  }));

  return { date, members };
}
