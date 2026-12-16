import { NaflLog } from '../models/index.js';
import { getPrayerTime } from './prayerTimes.js';
import { NAFL_TYPES } from '../constants/nawafil.js';

async function currentDate() {
  const { date } = await getPrayerTime('fajr', new Date());
  return date;
}

export async function logNafl(userId, { type }) {
  const date = await currentDate();

  const [log, created] = await NaflLog.findOrCreate({
    where: { user_id: userId, date, type },
  });

  return { type: log.type, date, already_logged: !created };
}

export async function removeNafl(userId, { type }) {
  const date = await currentDate();
  await NaflLog.destroy({ where: { user_id: userId, date, type } });
  return { message: 'Removed' };
}

export async function getNaflToday(userId) {
  const date = await currentDate();
  const logs = await NaflLog.findAll({ where: { user_id: userId, date } });
  const done = new Set(logs.map((l) => l.type));

  return {
    date,
    nawafil: NAFL_TYPES.map((type) => ({ type, done: done.has(type) })),
  };
}
