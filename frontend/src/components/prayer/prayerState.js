import { PRAYERS } from '../../utils/constants.js';

/**
 * Combine /prayers/today (status per prayer, server "time" state) with /prayers/times (real windows).
 * Returns per prayer: {prayer, name, phase: 'upcoming'|'now'|'ended', status, reason, start, end}
 */
export function buildPrayerList(today, times, now) {
  const byKey = Object.fromEntries((times?.prayers || []).map((p) => [p.prayer, p]));
  return PRAYERS.map((meta) => {
    const log = today?.prayers?.find((p) => p.prayer === meta.key) || {};
    const t = byKey[meta.key];
    let phase = log.time || 'upcoming';
    let start = null;
    let end = null;
    if (t) {
      start = Date.parse(t.start);
      end = Date.parse(t.end);
      phase = now >= end ? 'ended' : now >= start ? 'now' : 'upcoming';
    }
    return { ...meta, prayer: meta.key, phase, start, end, status: log.status ?? null, reason: log.reason ?? null, reason_note: log.reason_note ?? null };
  });
}

export function pickFocus(list) {
  const current = list.find((p) => p.phase === 'now');
  if (current) return { kind: 'now', p: current };
  const next = list.find((p) => p.phase === 'upcoming');
  if (next) return { kind: 'next', p: next };
  return null;
}
