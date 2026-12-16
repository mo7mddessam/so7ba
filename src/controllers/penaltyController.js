import { listPenalties, markPaid } from '../services/penaltyService.js';

export async function list(req, res, next) {
  try {
    res.status(200).json(await listPenalties(req.user.id, req.params.groupId));
  } catch (err) {
    next(err);
  }
}

export async function paid(req, res, next) {
  try {
    res.status(200).json(
      await markPaid(req.user.id, req.params.groupId, req.params.penaltyId)
    );
  } catch (err) {
    next(err);
  }
}
