import * as service from '../services/encouragementService.js';
import { httpError } from '../utils/httpError.js';

const EMOJIS = ['💪', '🤲', '🌟', '❤️'];

export const cheerController = {
  async send(req, res, next) {
    try {
      const emoji = req.body?.emoji;
      if (!EMOJIS.includes(emoji)) throw httpError(400, 'Invalid emoji');
      res.json(await service.send(req.user.id, req.params.groupId, req.params.userId, emoji));
    } catch (err) {
      next(err);
    }
  },

  async mine(req, res, next) {
    try {
      res.json(await service.mine(req.user.id, req.params.groupId));
    } catch (err) {
      next(err);
    }
  },
};
