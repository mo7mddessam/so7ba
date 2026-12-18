import {
  listPenalties,
  markPaid,
  sendExcuse,
  reviewExcuse,
} from '../services/penaltyService.js';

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

export async function excuse(req, res, next) {
  try {
    const { groupId, penaltyId } = req.params;
    res.json(await sendExcuse(req.user.id, groupId, penaltyId, req.body.excuse));
  } catch (err) {
    next(err);
  }
}

export async function review(req, res, next) {
  try {
    const { groupId, penaltyId } = req.params;
    res.json(await reviewExcuse(req.user.id, groupId, penaltyId, req.body.accept));
  } catch (err) {
    next(err);
  }
}
