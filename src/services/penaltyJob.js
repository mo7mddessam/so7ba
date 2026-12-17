import { Op } from 'sequelize';
import { Group, Membership, User, PrayerLog, Penalty, Vacation } from '../models/index.js';
import { getPrayerTime } from './prayerTimes.js';

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const timeZone = 'Africa/Cairo';

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const day = new Intl.DateTimeFormat('en-CA', { timeZone });

async function previousDate() {
  const { date } = await getPrayerTime('fajr', new Date());
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function isPenalized(status, group, user) {
  if (status === 'missed') return true;
  if (status === 'alone') return group.penalize_alone && user.gender !== 'female';
  if (!status) return group.penalize_unlogged;
  return false;
}

export async function calculatePenalties() {
  const date = await previousDate();
  const now = clock.format(new Date());
  const groups = await Group.findAll();

  for (const group of groups) {
    if (!group.penalty_amount || !group.penalty_time) continue;
    if (now < group.penalty_time) continue;

    const members = await Membership.findAll({
      where: { group_id: group.id },
      include: [{ model: User }],
    });
    const rows = [];

    for (const member of members) {
      if (day.format(member.createdAt) >= date) continue;

      const onVacation = await Vacation.findOne({
        where: {
          user_id: member.user_id,
          group_id: group.id,
          start_date: { [Op.lte]: date },
          end_date: { [Op.gte]: date },
        },
      });
      if (onVacation) continue;

      const logs = await PrayerLog.findAll({
        where: { user_id: member.user_id, date },
      });
      const statuses = Object.fromEntries(logs.map((l) => [l.prayer, l.status]));

      for (const prayer of PRAYERS) {
        if (!isPenalized(statuses[prayer], group, member.User)) continue;

        rows.push({
          group_id: group.id,
          user_id: member.user_id,
          date,
          prayer,
          amount: group.penalty_amount,
        });
      }
    }

    await Penalty.bulkCreate(rows, { ignoreDuplicates: true });
  }
}

export function startPenaltyJob() {
  const run = () =>
    calculatePenalties().catch((err) => console.error(err.message, err.cause));
  run();
  setInterval(run, 10 * 60 * 1000);
}
