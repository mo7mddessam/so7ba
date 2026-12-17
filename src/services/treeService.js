import { QueryTypes } from 'sequelize';
import sequelize from '../config/db.js';
import { Membership, User } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';
import { POINTS } from './leaderboardService.js';
import {
  NAFL_POINTS,
  NAFL_DAILY_CAP,
  RAWATIB,
  RAWATIB_BONUS,
  DUHA_QIYAM_BONUS,
} from '../constants/nawafil.js';
import { levelFromPoints } from '../constants/tree.js';

const ALL_JAMAA_BONUS = 10;

async function one(sql, replacements) {
  const rows = await sequelize.query(sql, {
    replacements,
    type: QueryTypes.SELECT,
  });
  return rows[0];
}

export async function totalPoints(userId) {
  const fard = await one(
    `
    SELECT COALESCE(SUM(${POINTS}), 0)::int AS total
    FROM prayer_logs p
    JOIN users u ON u.id = p.user_id
    WHERE p.user_id = :userId
    `,
    { userId }
  );

  const nafl = await one(
    `
    SELECT COALESCE(SUM(LEAST(d.points, :cap)), 0)::int AS total
    FROM (
      SELECT n.date,
        COUNT(*) * :perNafl
        + CASE WHEN COUNT(*) FILTER (WHERE n.type IN (:rawatib)) = :rawatibCount
               THEN :rawatibBonus ELSE 0 END
        + CASE WHEN COUNT(*) FILTER (WHERE n.type IN ('duha', 'qiyam')) > 0
               THEN :extraBonus ELSE 0 END AS points
      FROM nafl_logs n
      WHERE n.user_id = :userId
      GROUP BY n.date
    ) d
    `,
    {
      userId,
      cap: NAFL_DAILY_CAP,
      perNafl: NAFL_POINTS,
      rawatib: RAWATIB,
      rawatibCount: RAWATIB.length,
      rawatibBonus: RAWATIB_BONUS,
      extraBonus: DUHA_QIYAM_BONUS,
    }
  );

  const jamaa = await one(
    `
    SELECT COUNT(*)::int AS days
    FROM (
      SELECT p.date
      FROM prayer_logs p
      JOIN users u ON u.id = p.user_id
      WHERE p.user_id = :userId
        AND (p.status = 'jamaa'
             OR (u.gender = 'female' AND p.status IN ('alone', 'excused')))
      GROUP BY p.date
      HAVING COUNT(*) = 5
    ) d
    `,
    { userId }
  );

  return fard.total + nafl.total + jamaa.days * ALL_JAMAA_BONUS;
}

async function treeState(userId) {
  const { date } = await getPrayerTime('fajr', new Date());
  const row = await one(
    `
    SELECT COUNT(*)::int AS n
    FROM prayer_logs
    WHERE user_id = :userId
      AND status <> 'missed'
      AND date BETWEEN CAST(:date AS date) - 1 AND CAST(:date AS date)
    `,
    { userId, date }
  );
  return row.n > 0 ? 'awake' : 'sleepy';
}

export async function getMyTree(userId) {
  const total = await totalPoints(userId);
  const { level, progress, next } = levelFromPoints(total);
  return {
    level,
    progress,
    next,
    total_points: total,
    state: await treeState(userId),
  };
}

export async function getGarden(userId, groupId) {
  const me = await Membership.findOne({
    where: { user_id: userId, group_id: groupId },
  });
  if (!me) throw httpError(404, 'Group not found');

  const memberships = await Membership.findAll({
    where: { group_id: groupId },
    include: [{ model: User, attributes: ['id', 'display_name'] }],
  });

  return Promise.all(
    memberships.map(async (m) => {
      const total = await totalPoints(m.user_id);
      return {
        user_id: m.user_id,
        name: m.nickname || m.User.display_name,
        level: levelFromPoints(total).level,
        state: await treeState(m.user_id),
      };
    })
  );
}
