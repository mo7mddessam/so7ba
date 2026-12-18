import { Group, Membership, User, Penalty } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { notify } from './notificationService.js';

async function getMembership(userId, groupId) {
  const membership = await Membership.findOne({
    where: { user_id: userId, group_id: groupId },
  });
  if (!membership) throw httpError(404, 'Group not found');
  return membership;
}

export async function listPenalties(userId, groupId) {
  const me = await getMembership(userId, groupId);
  const group = await Group.findByPk(groupId);
  const seeAll = me.role !== 'member' || group.penalties_public;

  const penalties = await Penalty.findAll({
    where: { group_id: groupId, ...(!seeAll && { user_id: userId }) },
    include: [{ model: User, attributes: ['display_name'] }],
    order: [['date', 'DESC']],
  });

  return penalties.map((p) => ({
    id: p.id,
    user_id: p.user_id,
    name: p.User.display_name,
    date: p.date,
    prayer: p.prayer,
    amount: p.amount,
    status: p.status,
    excuse: me.role !== 'member' || p.user_id === userId ? p.excuse : undefined,
  }));
}

export async function markPaid(userId, groupId, penaltyId) {
  await getMembership(userId, groupId);

  const penalty = await Penalty.findOne({
    where: { id: penaltyId, group_id: groupId, user_id: userId },
  });
  if (!penalty) throw httpError(404, 'Penalty not found');
  if (penalty.status !== 'pending') throw httpError(409, 'Penalty is not pending');

  penalty.status = 'done';
  await penalty.save();
  return { message: 'Marked as paid' };
}

export async function sendExcuse(userId, groupId, penaltyId, excuse) {
  await getMembership(userId, groupId);
  const penalty = await Penalty.findOne({
    where: { id: penaltyId, group_id: groupId, user_id: userId, status: 'pending' },
  });
  if (!penalty) throw httpError(404, 'Penalty not found');

  await penalty.update({ excuse, status: 'review' });
  return { message: 'Excuse sent' };
}

export async function reviewExcuse(userId, groupId, penaltyId, accept) {
  const me = await getMembership(userId, groupId);
  if (me.role === 'member') throw httpError(403, 'Only admins can review excuses');

  const penalty = await Penalty.findOne({
    where: { id: penaltyId, group_id: groupId, status: 'review' },
  });
  if (!penalty) throw httpError(404, 'Excuse not found');
  if (penalty.user_id === userId && me.role !== 'owner') {
    throw httpError(403, 'You cannot review your own excuse');
  }

  await penalty.update({ status: accept ? 'cancelled' : 'pending' });

  await notify(penalty.user_id, accept ? 'excuse_accepted' : 'excuse_rejected', {
    group_id: groupId,
    penalty_id: penalty.id,
  });

  return { message: accept ? 'Excuse accepted' : 'Excuse rejected' };
}
