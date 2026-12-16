import { Group, Membership, User, Penalty } from '../models/index.js';
import { httpError } from '../utils/httpError.js';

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
    name: p.User.display_name,
    date: p.date,
    prayer: p.prayer,
    amount: p.amount,
    status: p.status,
  }));
}

export async function markPaid(userId, groupId, penaltyId) {
  await getMembership(userId, groupId);

  const penalty = await Penalty.findOne({
    where: { id: penaltyId, group_id: groupId, user_id: userId },
  });
  if (!penalty) throw httpError(404, 'Penalty not found');

  penalty.status = 'done';
  await penalty.save();
  return { message: 'Marked as paid' };
}
