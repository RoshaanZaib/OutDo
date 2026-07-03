import express from 'express';
import {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  inviteMember,
  acceptInvite,   // ✅ add
  declineInvite   // ✅ add
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getProjects)
  .post(createProject);

router.route('/:id')
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

router.post('/:id/invite', inviteMember);
router.post('/:id/accept-invite', acceptInvite);   // ✅ add
router.post('/:id/decline-invite', declineInvite); // ✅ add

export default router;