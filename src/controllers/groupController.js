import {
  createGroup,
  deleteGroup,
  removeMember,
  updateGroup,
  joinGroup,
  listMyGroups,
  listMembers,
  listRequests,
  approveRequest,
  rejectRequest,
  setMemberRole,
  leaveGroup,
  transferOwnership,
  updatePenaltySettings,
  previewGroup,
  groupDetails,
} from '../services/groupService.js';

export async function create(req, res, next) {
  try {
    const group = await createGroup(req.user.id, {
      name: req.body.name,
      description: req.body.description,
    });
    res.status(201).json(group);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const result = await deleteGroup(req.user.id, req.params.groupId);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function kick(req, res, next) {
  try {
    const result = await removeMember(
      req.user.id,
      req.params.groupId,
      req.params.userId
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const { name, description } = req.body;
    const group = await updateGroup(req.user.id, req.params.groupId, {
      name,
      description,
    });
    res.status(200).json(group);
  } catch (err) {
    next(err);
  }
}

export async function join(req, res, next) {
  try {
    const group = await joinGroup(req.user.id, {
      invite_code: req.body.invite_code,
    });
    res.status(200).json(group);
  } catch (err) {
    next(err);
  }
}

export async function listMine(req, res, next) {
  try {
    res.status(200).json(await listMyGroups(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function members(req, res, next) {
  try {
    res
      .status(200)
      .json(await listMembers(req.user.id, req.params.groupId));
  } catch (err) {
    next(err);
  }
}

export async function requests(req, res, next) {
  try {
    res
      .status(200)
      .json(await listRequests(req.user.id, req.params.groupId));
  } catch (err) {
    next(err);
  }
}

export async function approve(req, res, next) {
  try {
    const result = await approveRequest(
      req.user.id,
      req.params.groupId,
      req.params.requestId
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function reject(req, res, next) {
  try {
    const result = await rejectRequest(
      req.user.id,
      req.params.groupId,
      req.params.requestId
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function changeRole(req, res, next) {
  try {
    res.status(200).json(
      await setMemberRole(req.user.id, req.params.groupId, req.params.userId, req.body.role)
    );
  } catch (err) { next(err); }
}

export async function leave(req, res, next) {
  try {
    res.status(200).json(await leaveGroup(req.user.id, req.params.groupId));
  } catch (err) { next(err); }
}

export async function transfer(req, res, next) {
  try {
    res.status(200).json(
      await transferOwnership(req.user.id, req.params.groupId, req.params.userId)
    );
  } catch (err) { next(err); }
}

export async function penaltySettings(req, res, next) {
  try {
    res.status(200).json(
      await updatePenaltySettings(req.user.id, req.params.groupId, req.body)
    );
  } catch (err) {
    next(err);
  }
}

export async function preview(req, res, next) {
  try {
    res.status(200).json(await previewGroup(req.query.invite_code));
  } catch (err) {
    next(err);
  }
}

export async function details(req, res, next) {
  try {
    res.status(200).json(await groupDetails(req.user.id, req.params.groupId));
  } catch (err) {
    next(err);
  }
}
