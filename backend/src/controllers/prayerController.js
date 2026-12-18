import { logPrayer, getToday, getGroupToday } from '../services/prayerService.js';
import { getDayTimes } from '../services/prayerTimes.js';

export async function log(req, res, next) {
  try {
    res.status(200).json(await logPrayer(req.user.id, req.body));
  } catch (err) {
    next(err);
  }
}
export async function todayList(req, res, next) {
  try {
    res.json(await getToday(req.user.id));
  } catch (err) {
    next(err);
  }
}
export async function groupToday(req, res, next) {
  try {
    res.json(await getGroupToday(req.user.id, req.params.groupId));
  } catch (err) {
    next(err);
  }
}

export async function times(req, res, next) {
  try {
    res.json(await getDayTimes(new Date()));
  } catch (err) {
    next(err);
  }
}
