import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate, validateParams } from '../middlewares/validate.js';
import {
  createGroupSchema,
  updateGroupSchema,
  joinGroupSchema,
  setRoleSchema,
  groupParamsSchema,
  penaltySettingsSchema,
  excuseSchema,
  reviewSchema,
} from '../validators/userSchemas.js';
import {
  create, join, remove, kick, update,
  listMine, members, requests, approve, reject,
  changeRole, leave, transfer,
  penaltySettings, preview, details,
} from '../controllers/groupController.js';
import { list, paid, excuse, review } from '../controllers/penaltyController.js';
import { garden } from '../controllers/treeController.js';
import * as vacation from '../controllers/vacationController.js';
import { vacationSchema, vacationSettingsSchema } from '../validators/vacationSchemas.js';
import { results, prize } from '../controllers/resultsController.js';
import * as dua from '../controllers/duaController.js';
import { duaSchema, duaParamsSchema } from '../validators/duaSchemas.js';
import { cheerController } from '../controllers/encouragementController.js';
import * as buddy from '../controllers/buddyController.js';
import { buddyParamsSchema } from '../validators/buddySchemas.js';
import * as message from '../controllers/messageController.js';
import { messageSchema } from '../validators/messageSchemas.js';
import * as quran from '../controllers/quranController.js';
import { quranSchema } from '../validators/quranSchemas.js';
import * as adhkar from '../controllers/adhkarController.js';
import { adhkarSchema } from '../validators/adhkarSchemas.js';
import * as challenge from '../controllers/challengeController.js';
import { challengeSchema } from '../validators/challengeSchemas.js';
import * as image from '../controllers/imageController.js';
import { uploadImage } from '../middlewares/upload.js';

const router = Router();

router.use(authenticate);

router.get('/', listMine);
router.post('/', validate(createGroupSchema), create);
router.post('/join', validate(joinGroupSchema), join);
router.get('/preview', preview);

router.use('/:groupId', validateParams(groupParamsSchema));

router.get('/:groupId', details);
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

router.patch('/:groupId/penalty-settings', validate(penaltySettingsSchema), penaltySettings);

router.get('/:groupId/penalties', list);
router.post('/:groupId/penalties/:penaltyId/done', validateParams(groupParamsSchema), paid);
router.post('/:groupId/penalties/:penaltyId/excuse', validateParams(groupParamsSchema), validate(excuseSchema), excuse);
router.post('/:groupId/penalties/:penaltyId/review', validateParams(groupParamsSchema), validate(reviewSchema), review);

router.get('/:groupId/garden', garden);

router.post('/:groupId/vacation', validate(vacationSchema), vacation.start);
router.delete('/:groupId/vacation', vacation.end);
router.delete('/:groupId/members/:userId/vacation', validateParams(groupParamsSchema), vacation.cancel);
router.patch('/:groupId/vacation-settings', validate(vacationSettingsSchema), vacation.settings);

router.get('/:groupId/results', results);
router.put('/:groupId/prize', prize);

router.get('/:groupId/duas', dua.list);
router.post('/:groupId/duas', validate(duaSchema), dua.add);
router.post('/:groupId/duas/:duaId/amen', validateParams(duaParamsSchema), dua.amen);
router.delete('/:groupId/duas/:duaId', validateParams(duaParamsSchema), dua.remove);

router.post('/:groupId/members/:userId/encourage', validateParams(groupParamsSchema), cheerController.send);
router.get('/:groupId/encouragements', cheerController.mine);

router.get('/:groupId/buddy', buddy.get);
router.post('/:groupId/buddy/:userId', validateParams(buddyParamsSchema), buddy.request);
router.post('/:groupId/buddy/:userId/accept', validateParams(buddyParamsSchema), buddy.accept);
router.delete('/:groupId/buddy/:userId', validateParams(buddyParamsSchema), buddy.remove);

router.get('/:groupId/messages', message.inbox);
router.get('/:groupId/messages/:userId', validateParams(buddyParamsSchema), message.thread);
router.post('/:groupId/messages/:userId', validateParams(buddyParamsSchema), validate(messageSchema), message.send);

router.get('/:groupId/quran', validateParams(groupParamsSchema), quran.today);
router.put('/:groupId/quran', validateParams(groupParamsSchema), validate(quranSchema), quran.set);

router.get('/:groupId/adhkar', validateParams(groupParamsSchema), adhkar.today);
router.put('/:groupId/adhkar', validateParams(groupParamsSchema), validate(adhkarSchema), adhkar.set);

router.get('/:groupId/challenges', validateParams(groupParamsSchema), challenge.today);
router.put('/:groupId/challenges', validateParams(groupParamsSchema), validate(challengeSchema), challenge.save);

router.put('/:groupId/image', validateParams(groupParamsSchema), uploadImage, image.setGroup);
router.get('/:groupId/image', validateParams(groupParamsSchema), image.getGroup);

export default router;
