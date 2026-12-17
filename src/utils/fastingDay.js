import { HIJRI_ADJUSTMENT } from '../constants/challenges.js';

const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  timeZone: 'UTC',
  month: 'numeric',
  day: 'numeric',
});

export function fastingDay(date) {
  const d = new Date(`${date}T12:00:00Z`);
  const weekday = d.getUTCDay();
  d.setUTCDate(d.getUTCDate() + HIJRI_ADJUSTMENT);

  const parts = Object.fromEntries(
    formatter.formatToParts(d).map((p) => [p.type, parseInt(p.value)])
  );
  const { month, day } = parts;

  if (month === 9) return 'ramadan';
  if ((month === 10 && day === 1) || (month === 12 && day >= 10 && day <= 13)) return 'forbidden';

  const sunnah =
    weekday === 1 || weekday === 4 ||
    (day >= 13 && day <= 15) ||
    (month === 12 && day === 9) ||
    (month === 1 && day === 10);

  return sunnah ? 'sunnah' : 'other';
}
