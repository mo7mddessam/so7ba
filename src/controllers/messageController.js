import * as service from '../services/messageService.js';

const handle = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (err) {
    next(err);
  }
};

export const inbox = handle((req) => service.inbox(req.user.id, req.params.groupId));
export const thread = handle((req) => service.thread(req.user.id, req.params.groupId, req.params.userId));
export const send = handle((req) => service.send(req.user.id, req.params.groupId, req.params.userId, req.body.text.trim()));
