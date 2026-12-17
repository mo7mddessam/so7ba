import * as service from '../services/challengeService.js';

const handle = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (err) {
    next(err);
  }
};

export const save = handle((req) =>
  service.save(req.user.id, req.params.groupId, req.body));
export const today = handle((req) =>
  service.groupToday(req.user.id, req.params.groupId));
