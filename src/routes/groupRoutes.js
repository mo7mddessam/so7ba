import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate,validateParams } from '../middlewares/validate.js';
import {
  createGroupSchema,
  updateGroupSchema,
  joinGroupSchema,
  setRoleSchema,
  groupParamsSchema,
} from '../validators/userSchemas.js';
import {
  create, join, remove, kick, update,
  listMine, members, requests, approve, reject,changeRole,leave,transfer
} from '../controllers/groupController.js';

const router = Router();

router.use(authenticate);
router.use('/:groupId', validateParams(groupParamsSchema));
router.get('/', listMine);
router.post('/', validate(createGroupSchema), create);
router.post('/join', validate(joinGroupSchema), join);

router.patch('/:groupId', validate(updateGroupSchema), update);
router.delete('/:groupId', remove);

router.get('/:groupId/members', members);
router.delete('/:groupId/members/:userId', validateParams(groupParamsSchema), kick);

router.get('/:groupId/requests', requests);
router.post('/:groupId/requests/:requestId/approve', approve);
router.post('/:groupId/requests/:requestId/reject', reject);

router.post('/:groupId/leave', leave);
router.patch('/:groupId/members/:userId/role', validate(setRoleSchema), changeRole);
router.post('/:groupId/members/:userId/transfer-ownership', transfer);

export default router;
