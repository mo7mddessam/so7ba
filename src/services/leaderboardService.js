import { QueryTypes } from 'sequelize';
import sequelize from '../config/db.js';
import { Membership } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';
import {
  NAFL_POINTS,
  NAFL_DAILY_CAP,
  RAWATIB,
  RAWATIB_BONUS,
  DUHA_QIYAM_BONUS,
} from '../constants/nawafil.js';
import { QURAN_BONUS } from '../constants/quran.js';
import { ADHKAR_BONUS } from '../constants/adhkar.js';

export const POINTS = `CASE
  WHEN p.status IN ('jamaa', 'excused') THEN 10
  WHEN p.status = 'alone' THEN CASE WHEN u.gender = 'female' THEN 10 ELSE 7 END
  WHEN p.status = 'qadaa' THEN 3
  ELSE 0 END`;

const ALL_JAMAA_BONUS = 10;

async function run(sql, replacements = {}) {
  const { date } = await getPrayerTime('fajr', new Date());
  return sequelize.query(sql, {
    replacements: { ...replacements, date },
    type: QueryTypes.SELECT,
  });
}

async function naflScores(groupId) {
  const rows = await run(
    `
    SELECT d.user_id, SUM(LEAST(d.points, :cap))::int AS total
    FROM (
      SELECT n.user_id, n.date,
        COUNT(*) * :perNafl
        + CASE WHEN COUNT(*) FILTER (WHERE n.type IN (:rawatib)) = :rawatibCount
               THEN :rawatibBonus ELSE 0 END
        + CASE WHEN COUNT(*) FILTER (WHERE n.type IN ('duha', 'qiyam')) > 0
               THEN :extraBonus ELSE 0 END AS points
      FROM nafl_logs n
      JOIN memberships m ON m.user_id = n.user_id
      WHERE m.group_id = :groupId
        AND n.date BETWEEN CAST(:date AS date) - 6 AND CAST(:date AS date)
      GROUP BY n.user_id, n.date
    ) d
    GROUP BY d.user_id
    `,
    {
      groupId,
      cap: NAFL_DAILY_CAP,
      perNafl: NAFL_POINTS,
      rawatib: RAWATIB,
      rawatibCount: RAWATIB.length,
      rawatibBonus: RAWATIB_BONUS,
      extraBonus: DUHA_QIYAM_BONUS,
    }
  );

  return Object.fromEntries(rows.map((r) => [r.user_id, r.total]));
}

async function jamaaBonuses(groupId) {
  const rows = await run(
    `
    SELECT d.user_id, COUNT(*)::int AS days
    FROM (
      SELECT p.user_id, p.date
      FROM prayer_logs p
      JOIN memberships m ON m.user_id = p.user_id
      JOIN users u ON u.id = p.user_id
      WHERE m.group_id = :groupId
        AND p.date BETWEEN CAST(:date AS date) - 6 AND CAST(:date AS date)
        AND (p.status = 'jamaa'
             OR (u.gender = 'female' AND p.status IN ('alone', 'excused')))
      GROUP BY p.user_id, p.date
      HAVING COUNT(*) = 5
    ) d
    GROUP BY d.user_id
    `,
    { groupId }
  );

  return Object.fromEntries(rows.map((r) => [r.user_id, r.days * ALL_JAMAA_BONUS]));
}

async function quranBonuses(groupId) {
  const rows = await run(
    `
    SELECT q.user_id, COUNT(*)::int AS days
    FROM quran_logs q
    JOIN memberships m ON m.user_id = q.user_id AND m.group_id = q.group_id
    WHERE q.group_id = :groupId
      AND q.done
      AND q.date BETWEEN CAST(:date AS date) - 6 AND CAST(:date AS date)
    GROUP BY q.user_id
    `,
    { groupId }
  );

  return Object.fromEntries(rows.map((r) => [r.user_id, r.days * QURAN_BONUS]));
}

async function adhkarBonuses(groupId) {
  const rows = await run(
    `
    SELECT a.user_id, SUM(a.morning::int + a.evening::int)::int AS times
    FROM adhkar_logs a
    JOIN memberships m ON m.user_id = a.user_id AND m.group_id = a.group_id
    WHERE a.group_id = :groupId
      AND a.date BETWEEN CAST(:date AS date) - 6 AND CAST(:date AS date)
    GROUP BY a.user_id
    `,
    { groupId }
  );

  return Object.fromEntries(rows.map((r) => [r.user_id, r.times * ADHKAR_BONUS]));
}

export async function groupsRanking() {
  const groups = await run(
    `
    SELECT g.id, g.name, g.gender,
      COUNT(DISTINCT m.user_id)::int AS members,
      COALESCE(SUM(${POINTS}), 0)::int AS fard
    FROM groups g
    JOIN memberships m ON m.group_id = g.id
    JOIN users u ON u.id = m.user_id
    LEFT JOIN prayer_logs p ON p.user_id = m.user_id
      AND p.date BETWEEN CAST(:date AS date) - 6 AND CAST(:date AS date)
    GROUP BY g.id, g.name, g.gender
    HAVING COUNT(DISTINCT m.user_id) >= 3
    `
  );

  const sum = (obj) => Object.values(obj).reduce((total, n) => total + n, 0);

  const results = await Promise.all(
    groups.map(async (g) => {
      const nafl = sum(await naflScores(g.id));
      const bonus = sum(await jamaaBonuses(g.id));
      const quran = sum(await quranBonuses(g.id));
      const adhkar = sum(await adhkarBonuses(g.id));

      return {
        id: g.id,
        name: g.name,
        gender: g.gender,
        members: g.members,
        score: Math.round((g.fard + nafl + bonus + quran + adhkar) / g.members),
      };
    })
  );

  return results.sort((a, b) => b.score - a.score).slice(0, 20);
}

export async function membersRanking(userId, groupId) {
  const isMember = await Membership.findOne({
    where: { user_id: userId, group_id: groupId },
  });
  if (!isMember) throw httpError(403, 'إنت مش عضو في الجروب ده');

  const fard = await run(
    `
    SELECT u.id, u.display_name AS name, COALESCE(SUM(${POINTS}), 0)::int AS score
    FROM memberships m
    JOIN users u ON u.id = m.user_id
    LEFT JOIN prayer_logs p ON p.user_id = u.id
      AND p.date BETWEEN CAST(:date AS date) - 6 AND CAST(:date AS date)
    WHERE m.group_id = :groupId
    GROUP BY u.id
    `,
    { groupId }
  );

  const nafl = await naflScores(groupId);
  const bonus = await jamaaBonuses(groupId);
  const quran = await quranBonuses(groupId);
  const adhkar = await adhkarBonuses(groupId);

  return fard
    .map((r) => {
      const naflPoints = nafl[r.id] ?? 0;
      const bonusPoints = bonus[r.id] ?? 0;
      const quranPoints = quran[r.id] ?? 0;
      const adhkarPoints = adhkar[r.id] ?? 0;

      return {
        id: r.id,
        name: r.name,
        fard: r.score,
        nafl: naflPoints,
        bonus: bonusPoints,
        quran: quranPoints,
        adhkar: adhkarPoints,
        score: r.score + naflPoints + bonusPoints + quranPoints + adhkarPoints,
      };
    })
    .sort((a, b) => b.score - a.score);
}
