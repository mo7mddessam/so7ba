import * as service from '../services/duaService.js';

const handle = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (err) {
    next(err);
  }
};

export const add = handle((req) =>
  service.addDua(req.user.id, req.params.groupId, req.body.text));
export const list = handle((req) =>
  service.listDuas(req.user.id, req.params.groupId));
export const amen = handle((req) =>
  service.sayAmen(req.user.id, req.params.groupId, req.params.duaId));
export const remove = handle((req) =>
  service.deleteDua(req.user.id, req.params.groupId, req.params.duaId));
