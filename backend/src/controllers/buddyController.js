import * as service from '../services/buddyService.js';

const handle = (fn) => async (req, res, next) => {
  try {
    const { groupId, userId: otherId } = req.params;
    res.json(await fn(req.user.id, groupId, otherId));
  } catch (err) {
    next(err);
  }
};

export const get = handle(service.get);
export const request = handle(service.request);
export const accept = handle(service.accept);
export const remove = handle(service.remove);
