import * as service from '../services/vacationService.js';

const handle = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (err) {
    next(err);
  }
};

export const start = handle((req) =>
  service.startVacation(req.user.id, req.params.groupId, req.body.days));
export const end = handle((req) =>
  service.endMyVacation(req.user.id, req.params.groupId));
export const cancel = handle((req) =>
  service.cancelVacation(req.user.id, req.params.groupId, req.params.userId));
export const settings = handle((req) =>
  service.setMaxDays(req.user.id, req.params.groupId, req.body.max_vacation_days));
