import * as service from '../services/quranService.js';

const handle = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (err) {
    next(err);
  }
};

export const set = handle((req) =>
  service.setPages(req.user.id, req.params.groupId, req.body.done));
export const today = handle((req) =>
  service.groupToday(req.user.id, req.params.groupId));
