import crypto from 'crypto';
import sequelize from '../config/db.js';
import { Op } from 'sequelize';
import { Group, Membership, User, JoinRequest, Vacation } from '../models/index.js';
import { httpError } from '../utils/httpError.js';
import { notify } from './notificationService.js';

function generateInviteCode() {
  return crypto.randomBytes(5).toString('hex').toUpperCase();
}

async function getMembership(userId, groupId) {
  const membership = await Membership.findOne({
    where: { user_id: userId, group_id: groupId },
  });
  if (!membership) throw httpError(404, 'Group not found');
  return membership;
}

export async function createGroup(userId, { name, description }) {
  const user = await User.findByPk(userId);

  return sequelize.transaction(async (t) => {
    const group = await Group.create(
      {
        name,
        description,
        invite_code: generateInviteCode(),
        owner_id: userId,
        gender: user.gender,
      },
      { transaction: t }
    );

    await Membership.create(
      { user_id: userId, group_id: group.id, role: 'owner' },
      { transaction: t }
    );

    return { id: group.id, name: group.name, invite_code: group.invite_code };
  });
}

export async function deleteGroup(userId, groupId) {
  const membership = await getMembership(userId, groupId);
  if (membership.role !== 'owner') {
    throw httpError(403, 'Only the owner can delete the group');
  }

  await Group.destroy({ where: { id: groupId } });
  return { message: 'Group deleted' };
}

export async function removeMember(userId, groupId, targetUserId) {
  const me = await getMembership(userId, groupId);
  if (me.role !== 'owner' && me.role !== 'admin') {
    throw httpError(403, 'Only admins can remove members');
  }

  const target = await Membership.findOne({
    where: { user_id: targetUserId, group_id: groupId },
  });
  if (!target) throw httpError(404, 'Member not found');

  if (target.role === 'owner') {
    throw httpError(403, 'Cannot remove the owner');
  }
  if (target.role === 'admin' && me.role !== 'owner') {
    throw httpError(403, 'Only the owner can remove an admin');
  }

  await target.destroy();
  return { message: 'Member removed' };
}

export async function updateGroup(userId, groupId, { name, description }) {
  const me = await getMembership(userId, groupId);
  if (me.role !== 'owner' && me.role !== 'admin') {
    throw httpError(403, 'Only admins can edit the group');
  }

  const group = await Group.findByPk(groupId);

  if (name !== undefined) group.name = name;
  if (description !== undefined) group.description = description;

  await group.save();

  return { id: group.id, name: group.name, description: group.description };
}

export async function joinGroup(userId, { invite_code }) {
  const group = await Group.findOne({ where: { invite_code } });
  if (!group) throw httpError(404, 'Invalid invite code');

  const user = await User.findByPk(userId);
  if (group.gender && user.gender !== group.gender) {
    throw httpError(403, 'This group is not available to you');
  }

  const member = await Membership.findOne({
    where: { user_id: userId, group_id: group.id },
  });
  if (member) throw httpError(409, 'Already a member of this group');

  const existing = await JoinRequest.findOne({
    where: { user_id: userId, group_id: group.id },
  });

  if (existing) {
    if (existing.status === 'pending') {
      throw httpError(409, 'Request already pending');
    }
    if (existing.status === 'rejected') {
      throw httpError(403, 'Your request was rejected');
    }
    existing.status = 'pending';
    await existing.save();
    return { message: 'Request sent', group: group.name };
  }

  await JoinRequest.create({ user_id: userId, group_id: group.id });
  return { message: 'Request sent', group: group.name };
}

export async function listMyGroups(userId) {
  const memberships = await Membership.findAll({
    where: { user_id: userId },
    include: [{ model: Group }],
  });

  const counts = await Membership.findAll({
    where: { group_id: memberships.map((m) => m.group_id) },
    attributes: ['group_id', [sequelize.fn('COUNT', sequelize.col('user_id')), 'n']],
    group: ['group_id'],
    raw: true,
  });
  const countOf = Object.fromEntries(counts.map((c) => [c.group_id, Number(c.n)]));

  return memberships.map((m) => ({
    id: m.Group.id,
    name: m.Group.name,
    description: m.Group.description,
    role: m.role,
    member_count: countOf[m.Group.id] ?? 1,
    image_url: m.Group.image_key ?? null,
  }));
}

export async function groupDetails(userId, groupId) {
  const me = await getMembership(userId, groupId);
  const group = await Group.findByPk(groupId);
  const member_count = await Membership.count({ where: { group_id: groupId } });
  const isAdmin = me.role !== 'member';

  const vacation = await Vacation.findOne({
    where: { user_id: userId, group_id: groupId, end_date: { [Op.gte]: new Date().toISOString().slice(0, 10) } },
  });

  return {
    id: group.id,
    name: group.name,
    description: group.description,
    role: me.role,
    member_count,
    image_url: group.image_key ?? null,
    monthly_prize: group.monthly_prize ?? null,
    max_vacation_days: group.max_vacation_days,
    penalties_public: group.penalties_public,
    my_vacation: vacation
      ? { start_date: vacation.start_date, end_date: vacation.end_date }
      : null,
    ...(isAdmin && {
      invite_code: group.invite_code,
      penalty_amount: group.penalty_amount,
      penalty_time: group.penalty_time,
      penalize_alone: group.penalize_alone,
      penalize_unlogged: group.penalize_unlogged,
    }),
  };
}

export async function listMembers(userId, groupId) {
  await getMembership(userId, groupId);

  const memberships = await Membership.findAll({
    where: { group_id: groupId },
    include: [{ model: User, attributes: ['id', 'display_name'] }],
  });

  return memberships.map((m) => ({
    user_id: m.User.id,
    name: m.nickname || m.User.display_name,
    role: m.role,
  }));
}

export async function listRequests(userId, groupId) {
  const me = await getMembership(userId, groupId);
  if (me.role !== 'owner' && me.role !== 'admin') {
    throw httpError(403, 'Only admins can view requests');
  }

  const requests = await JoinRequest.findAll({
    where: { group_id: groupId, status: 'pending' },
    include: [{ model: User, attributes: ['id', 'display_name'] }],
  });

  return requests.map((r) => ({
    id: r.id,
    user_id: r.User.id,
    name: r.User.display_name,
  }));
}

async function getPendingRequest(userId, groupId, requestId) {
  const me = await getMembership(userId, groupId);
  if (me.role !== 'owner' && me.role !== 'admin') {
    throw httpError(403, 'Only admins can handle requests');
  }

  const request = await JoinRequest.findOne({
    where: { id: requestId, group_id: groupId, status: 'pending' },
  });
  if (!request) throw httpError(404, 'Request not found');
  return request;
}

export async function approveRequest(userId, groupId, requestId) {
  const request = await getPendingRequest(userId, groupId, requestId);

  const result = await sequelize.transaction(async (t) => {
    request.status = 'approved';
    await request.save({ transaction: t });

    await Membership.create(
      { user_id: request.user_id, group_id: groupId, role: 'member' },
      { transaction: t }
    );

    return { message: 'Request approved' };
  });

  await notify(request.user_id, 'join_approved', { group_id: groupId });
  return result;
}

export async function rejectRequest(userId, groupId, requestId) {
  const request = await getPendingRequest(userId, groupId, requestId);
  request.status = 'rejected';
  await request.save();

  await notify(request.user_id, 'join_rejected', { group_id: groupId });
  return { message: 'Request rejected' };
}

export async function setMemberRole(userId, groupId, targetUserId, role) {
  const me = await getMembership(userId, groupId);
  if (me.role !== 'owner') {
    throw httpError(403, 'Only the owner can change roles');
  }

  const target = await Membership.findOne({
    where: { user_id: targetUserId, group_id: groupId },
  });
  if (!target) throw httpError(404, 'Member not found');
  if (target.role === 'owner') {
    throw httpError(403, 'Cannot change the owner role');
  }

  target.role = role;
  await target.save();
  return { message: 'Role updated', role };
}

export async function leaveGroup(userId, groupId) {
  const me = await getMembership(userId, groupId);
  if (me.role === 'owner') {
    throw httpError(403, 'Transfer ownership before leaving');
  }
  await me.destroy();
  return { message: 'Left the group' };
}

export async function transferOwnership(userId, groupId, targetUserId) {
  return sequelize.transaction(async (t) => {
    const me = await getMembership(userId, groupId);
    if (me.role !== 'owner') {
      throw httpError(403, 'Only the owner can transfer ownership');
    }
    if (targetUserId === userId) {
      throw httpError(400, 'You are already the owner');
    }

    const target = await Membership.findOne({
      where: { user_id: targetUserId, group_id: groupId },
      transaction: t,
    });
    if (!target) throw httpError(404, 'Member not found');

    me.role = 'admin';
    target.role = 'owner';
    await me.save({ transaction: t });
    await target.save({ transaction: t });
    await Group.update(
      { owner_id: targetUserId },
      { where: { id: groupId }, transaction: t }
    );

    return { message: 'Ownership transferred' };
  });
}

export async function updatePenaltySettings(userId, groupId, settings) {
  const me = await getMembership(userId, groupId);
  if (me.role !== 'owner' && me.role !== 'admin') {
    throw httpError(403, 'Only admins can change penalty settings');
  }

  const group = await Group.findByPk(groupId);
  group.set(settings);

  if (group.penalty_amount && !group.penalty_time) {
    throw httpError(400, 'penalty_time is required');
  }

  await group.save();

  return {
    penalty_amount: group.penalty_amount,
    penalty_time: group.penalty_time,
    penalties_public: group.penalties_public,
    penalize_alone: group.penalize_alone,
    penalize_unlogged: group.penalize_unlogged,
  };
}

export async function previewGroup(invite_code) {
  const group = await Group.findOne({ where: { invite_code } });
  if (!group) throw httpError(404, 'Invalid invite code');

  const hasPenalty = Boolean(group.penalty_amount);

  return {
    name: group.name,
    description: group.description,
    penalties: hasPenalty
      ? {
          amount: group.penalty_amount,
          time: group.penalty_time,
          for_missed: true,
          for_alone: group.penalize_alone,
          for_unlogged: group.penalize_unlogged,
          visible_to_all: group.penalties_public,
        }
      : null,
  };
}
