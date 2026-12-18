import { QueryTypes } from 'sequelize';
import sequelize from '../config/db.js';
import { Group, Membership } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { getPrayerTime } from './prayerTimes.js';
import { POINTS } from './leaderboardService.js';
import {
  NAFL_POINTS, NAFL_DAILY_CAP, RAWATIB, RAWATIB_BONUS, DUHA_QIYAM_BONUS,
} from '../constants/nawafil.js';
import { QURAN_BONUS } from '../constants/quran.js';
import { ADHKAR_BONUS } from '../constants/adhkar.js';
import { SADAQA_POINTS } from '../constants/challenges.js';

async function getMembership(userId, groupId) {
  const m = await Membership.findOne({ where: { user_id: userId, group_id: groupId } });
  if (!m) throw httpError(404, 'Group not found');
  return m;
}

export async function setPrize(userId, groupId, prize) {
  const me = await getMembership(userId, groupId);
  if (me.role === 'member') throw httpError(403, 'Admins only');
  await Group.update({ monthly_prize: prize }, { where: { id: groupId } });
  return { monthly_prize: prize };
}

export async function monthlyResults(userId, groupId, month) {
  await getMembership(userId, groupId);
  const { date: today } = await getPrayerTime('fajr', new Date());
  const [y, m] = today.split('-').map(Number);
  const target = month ?? new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(target)) throw httpError(400, 'month must be YYYY-MM');

  const [ty, tm] = target.split('-').map(Number);
  const start = `${target}-01`;
  const end = new Date(Date.UTC(ty, tm, 0)).toISOString().slice(0, 10);

  const ranking = await sequelize.query(
    `
    SELECT u.id, u.display_name AS name, (
      (SELECT COALESCE(SUM(${POINTS}), 0) FROM prayer_logs p
        WHERE p.user_id = u.id AND p.date BETWEEN :start AND :end)
      + (SELECT COALESCE(SUM(LEAST(d.points, :cap)), 0) FROM (
          SELECT COUNT(*) * :perNafl
            + CASE WHEN COUNT(*) FILTER (WHERE n.type IN (:rawatib)) = :rawatibCount
                   THEN :rawatibBonus ELSE 0 END
            + CASE WHEN COUNT(*) FILTER (WHERE n.type IN ('duha', 'qiyam')) > 0
                   THEN :extraBonus ELSE 0 END AS points
          FROM nafl_logs n
          WHERE n.user_id = u.id AND n.date BETWEEN :start AND :end
          GROUP BY n.date) d)
      + 10 * (SELECT COUNT(*) FROM (
          SELECT p.date FROM prayer_logs p
          WHERE p.user_id = u.id AND p.date BETWEEN :start AND :end
            AND (p.status = 'jamaa'
                 OR (u.gender = 'female' AND p.status IN ('alone', 'excused')))
          GROUP BY p.date HAVING COUNT(*) = 5) j)
      + :quranBonus * (SELECT COUNT(*) FROM quran_logs q
          WHERE q.user_id = u.id AND q.group_id = :groupId
            AND q.done AND q.date BETWEEN :start AND :end)
      + :adhkarBonus * (SELECT COALESCE(SUM(a.morning::int + a.evening::int), 0)
          FROM adhkar_logs a
          WHERE a.user_id = u.id AND a.group_id = :groupId
            AND a.date BETWEEN :start AND :end)
      + (SELECT COALESCE(SUM(c.fasting_points + c.sadaqa::int * :sadaqaPoints), 0)
          FROM challenge_logs c
          WHERE c.user_id = u.id AND c.group_id = :groupId
            AND c.date BETWEEN :start AND :end)
    )::int AS score
    FROM memberships ms
    JOIN users u ON u.id = ms.user_id
    WHERE ms.group_id = :groupId
    ORDER BY score DESC
    `,
    {
      replacements: {
        groupId, start, end,
        cap: NAFL_DAILY_CAP, perNafl: NAFL_POINTS,
        rawatib: RAWATIB, rawatibCount: RAWATIB.length,
        rawatibBonus: RAWATIB_BONUS, extraBonus: DUHA_QIYAM_BONUS,
        quranBonus: QURAN_BONUS,
        adhkarBonus: ADHKAR_BONUS,
        sadaqaPoints: SADAQA_POINTS,
      },
      type: QueryTypes.SELECT,
    }
  );

  const group = await Group.findByPk(groupId);
  const finished = end < today;
  const top = ranking[0]?.score ?? 0;

  return {
    month: target,
    finished,
    prize: group.monthly_prize,
    winners: finished && top > 0 ? ranking.filter((r) => r.score === top) : [],
    ranking,
  };
}
