import { Router } from 'express';
import {
  createAnnouncement,
  getAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement
} from '../controllers/announcement.controller';
import { authMiddleware, managerMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authMiddleware, managerMiddleware, createAnnouncement);
router.get('/', authMiddleware, getAnnouncements);
router.get('/:id', authMiddleware, getAnnouncementById);
router.put('/:id', authMiddleware, updateAnnouncement);
router.delete('/:id', authMiddleware, deleteAnnouncement);

export default router;
