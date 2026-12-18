import * as service from '../services/notificationService.js';

const handle = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (err) {
    next(err);
  }
};

export const list = handle((req) => service.listNotifications(req.user.id));
export const read = handle((req) => service.markRead(req.user.id, req.params.id));
export const readAll = handle((req) => service.markAllRead(req.user.id));
