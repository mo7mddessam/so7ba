const TZ = 'Africa/Cairo';
const cache = new Map();

const dayOf = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
const clockOf = (d) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

async function getTimings(date) {
  if (cache.has(date)) return cache.get(date);

  const ddmmyyyy = date.split('-').reverse().join('-');
  const res = await fetch(
    `https://api.aladhan.com/v1/timingsByCity/${ddmmyyyy}?city=Cairo&country=Egypt&method=5`
  );
  if (!res.ok) throw new Error('مش عارف أجيب المواقيت');

  const { data } = await res.json();
  cache.set(date, data.timings);
  return data.timings;
}

export async function getDayTimes(at = new Date()) {
  let date = dayOf(at);
  let t = await getTimings(date);
  let now = toMin(clockOf(at));
  if (now < toMin(t.Fajr)) {
    date = dayOf(new Date(at.getTime() - 24 * 60 * 60 * 1000));
    t = await getTimings(date);
    now += 1440;
  }
  const at_ = (min) => new Date(at.getTime() + (min - now) * 60000).toISOString();
  const bounds = {
    fajr: [toMin(t.Fajr), toMin(t.Sunrise)],
    dhuhr: [toMin(t.Dhuhr), toMin(t.Asr)],
    asr: [toMin(t.Asr), toMin(t.Maghrib)],
    maghrib: [toMin(t.Maghrib), toMin(t.Isha)],
    isha: [toMin(t.Isha), toMin(t.Fajr) + 1440],
  };
  return {
    date,
    server_time: at.toISOString(),
    prayers: Object.entries(bounds).map(([prayer, [s, e]]) => ({
      prayer,
      start: at_(s),
      end: at_(e),
    })),
  };
}

export async function getPrayerTime(prayer, at) {
  let date = dayOf(at);
  let t = await getTimings(date);
  let now = toMin(clockOf(at));

  if (now < toMin(t.Fajr)) {
    date = dayOf(new Date(at.getTime() - 24 * 60 * 60 * 1000));
    t = await getTimings(date);
    now += 1440;
  }

  const windows = {
    fajr: [toMin(t.Fajr), toMin(t.Sunrise)],
    dhuhr: [toMin(t.Dhuhr), toMin(t.Asr)],
    asr: [toMin(t.Asr), toMin(t.Maghrib)],
    maghrib: [toMin(t.Maghrib), toMin(t.Isha)],
    isha: [toMin(t.Isha), toMin(t.Fajr) + 1440],
  };
  const [start, end] = windows[prayer];

  return { date, started: now >= start, ended: now >= end };
}
