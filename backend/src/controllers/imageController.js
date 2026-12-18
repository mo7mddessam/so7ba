import * as service from '../services/imageService.js';

const handle = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (err) {
    next(err);
  }
};

export const setAvatar = handle((req) => service.setAvatar(req.user.id, req.file));
export const getAvatar = handle((req) => service.getAvatar(req.user.id));
export const setGroup = handle((req) =>
  service.setGroupImage(req.user.id, req.params.groupId, req.file));
export const getGroup = handle((req) =>
  service.getGroupImage(req.user.id, req.params.groupId));
