import { QueryTypes } from 'sequelize';
import sequelize from '../config/db.js';
import { Membership } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { cached } from '../utils/cache.js';
import { getPrayerTime } from './prayerTimes.js';
import {
  NAFL_POINTS, NAFL_DAILY_CAP, RAWATIB, RAWATIB_BONUS, DUHA_QIYAM_BONUS,
} from '../constants/nawafil.js';
import { QURAN_BONUS } from '../constants/quran.js';
import { ADHKAR_BONUS } from '../constants/adhkar.js';
import { SADAQA_POINTS } from '../constants/challenges.js';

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

const byUser = (rows) => Object.fromEntries(rows.map((r) => [r.user_id, r.total]));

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
  return byUser(rows);
}

async function jamaaBonuses(groupId) {
  const rows = await run(
    `
    SELECT d.user_id, (COUNT(*) * :bonus)::int AS total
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
    { groupId, bonus: ALL_JAMAA_BONUS }
  );
  return byUser(rows);
}

// مجموع نقط آخر ٧ أيام من جدول، حسب expression
async function weekly(groupId, table, expression, replacements = {}) {
  const rows = await run(
    `
    SELECT t.user_id, SUM(${expression})::int AS total
    FROM ${table} t
    JOIN memberships m ON m.user_id = t.user_id AND m.group_id = t.group_id
    WHERE t.group_id = :groupId
      AND t.date BETWEEN CAST(:date AS date) - 6 AND CAST(:date AS date)
    GROUP BY t.user_id
    `,
    { groupId, ...replacements }
  );
  return byUser(rows);
}

async function extraScores(groupId) {
  const [nafl, bonus, quran, adhkar, fasting, sadaqa] = await Promise.all([
    naflScores(groupId),
    jamaaBonuses(groupId),
    weekly(groupId, 'quran_logs', 't.done::int * :points', { points: QURAN_BONUS }),
    weekly(groupId, 'adhkar_logs', '(t.morning::int + t.evening::int) * :points', { points: ADHKAR_BONUS }),
    weekly(groupId, 'challenge_logs', 't.fasting_points'),
    weekly(groupId, 'challenge_logs', 't.sadaqa::int * :points', { points: SADAQA_POINTS }),
  ]);
  return { nafl, bonus, quran, adhkar, fasting, sadaqa };
}

async function computeGroupsRanking() {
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

  const results = await Promise.all(
    groups.map(async (g) => {
      const extras = await extraScores(g.id);
      const extra = Object.values(extras)
        .flatMap((scores) => Object.values(scores))
        .reduce((total, n) => total + n, 0);

      return {
        id: g.id,
        name: g.name,
        gender: g.gender,
        members: g.members,
        score: Math.round((g.fard + extra) / g.members),
      };
    })
  );

  return results.sort((a, b) => b.score - a.score).slice(0, 20);
}

export const groupsRanking = () => cached('ranking:groups', 60, computeGroupsRanking);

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

  const extras = await extraScores(groupId);

  return fard
    .map((r) => {
      const points = Object.fromEntries(
        Object.entries(extras).map(([key, scores]) => [key, scores[r.id] ?? 0])
      );
      const extra = Object.values(points).reduce((total, n) => total + n, 0);

      const score = r.score + extra;
      // Privacy: the per-category breakdown (which reveals prayer types and
      // fasting kind) is only returned for the requesting user.
      if (r.id !== userId) return { id: r.id, name: r.name, score };
      return { id: r.id, name: r.name, fard: r.score, ...points, score };
    })
    .sort((a, b) => b.score - a.score);
}
