import { QueryTypes } from 'sequelize';
import sequelize from '../config/db.js';
import { StreakShield, Vacation } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';

async function successfulDays(userId) {
  const rows = await sequelize.query(
    `
    SELECT p.date::text AS date
    FROM prayer_logs p
    JOIN users u ON u.id = p.user_id
    WHERE p.user_id = :userId
    GROUP BY p.date, u.gender
    HAVING
      (u.gender = 'female'
        AND COUNT(*) FILTER (WHERE p.status IN ('jamaa', 'alone', 'excused')) = 5)
      OR
      (COALESCE(u.gender, 'male') <> 'female'
        AND COUNT(*) FILTER (WHERE p.status = 'jamaa') >= 2)
    `,
    { replacements: { userId }, type: QueryTypes.SELECT }
  );
  return new Set(rows.map((r) => r.date));
}

async function shieldedDays(userId) {
  const shields = await StreakShield.findAll({ where: { user_id: userId } });
  return new Set(shields.map((s) => s.date));
}

function shiftDay(date, days) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function getStreak(userId) {
  const { date: today } = await getPrayerTime('fajr', new Date());
  const done = await successfulDays(userId);
  const shields = await shieldedDays(userId);

  const ok = (d) => done.has(d) || shields.has(d);

  let streak = done.has(today) ? 1 : 0;
  let cursor = shiftDay(today, -1);

  const off = await vacationDays(userId);

  while (ok(cursor) || off.has(cursor)) {
    if (ok(cursor)) streak += 1;
    cursor = shiftDay(cursor, -1);
  }

  const weekAgo = shiftDay(today, -6);
  const usedThisWeek = [...shields].some((d) => d >= weekAgo && d <= today);

  return {
    streak,
    today_done: done.has(today),
    shield_used_today: shields.has(today),
    shield_available: !usedThisWeek,
  };
}

export async function useShield(userId) {
  const { date: today } = await getPrayerTime('fajr', new Date());
  const shields = await shieldedDays(userId);

  const weekAgo = shiftDay(today, -6);
  if ([...shields].some((d) => d >= weekAgo && d <= today)) {
    throw httpError(409, 'Shield already used this week');
  }

  await StreakShield.create({ user_id: userId, date: today });
  return { message: 'Shield activated for today', date: today };
}

async function vacationDays(userId) {
  const vacations = await Vacation.findAll({ where: { user_id: userId } });
  const days = new Set();
  for (const v of vacations) {
    for (let d = v.start_date; d <= v.end_date; d = shiftDay(d, 1)) days.add(d);
  }
  return days;
}
