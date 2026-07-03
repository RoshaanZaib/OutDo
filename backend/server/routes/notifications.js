import express from 'express';
import {
  getNotifications,
  markAsRead,
  markAllAsRead  // ✅ added
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getNotifications);
router.patch('/read-all', markAllAsRead);       // ✅ added — must be before /:id
router.patch('/:id/read', markAsRead);

export default router;