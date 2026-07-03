import express from 'express';
import { getComments, addComment } from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // All comment routes are protected

router.route('/:taskId')
  .get(getComments)
  .post(addComment);

export default router;
