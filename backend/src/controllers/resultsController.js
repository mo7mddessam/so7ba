import { monthlyResults, setPrize } from '../services/resultsService.js';

export async function results(req, res, next) {
  try {
    res.json(await monthlyResults(req.user.id, req.params.groupId, req.query.month));
  } catch (err) {
    next(err);
  }
}

export async function prize(req, res, next) {
  try {
    const text = String(req.body?.prize ?? '').trim().slice(0, 200);
    res.json(await setPrize(req.user.id, req.params.groupId, text));
  } catch (err) {
    next(err);
  }
}
