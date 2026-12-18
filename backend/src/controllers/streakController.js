import { getStreak, useShield } from '../services/streakService.js';

export async function myStreak(req, res, next) {
  try {
    res.status(200).json(await getStreak(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function shield(req, res, next) {
  try {
    res.status(200).json(await useShield(req.user.id));
  } catch (err) {
    next(err);
  }
}
