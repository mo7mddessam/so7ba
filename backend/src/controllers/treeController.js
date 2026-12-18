import { getMyTree, getGarden } from '../services/treeService.js';

export async function myTree(req, res, next) {
  try {
    res.status(200).json(await getMyTree(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function garden(req, res, next) {
  try {
    res.status(200).json(await getGarden(req.user.id, req.params.groupId));
  } catch (err) {
    next(err);
  }
}
