import { logNafl, removeNafl, getNaflToday } from '../services/naflService.js';

export async function log(req, res, next) {
  try {
    res.status(200).json(await logNafl(req.user.id, { type: req.body.type }));
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    res.status(200).json(await removeNafl(req.user.id, { type: req.body.type }));
  } catch (err) {
    next(err);
  }
}

export async function today(req, res, next) {
  try {
    res.status(200).json(await getNaflToday(req.user.id));
  } catch (err) {
    next(err);
  }
}
