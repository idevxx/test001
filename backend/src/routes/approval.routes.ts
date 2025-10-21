import { Router } from 'express';
import {
  createApproval,
  getApprovals,
  getApprovalById,
  updateApprovalStatus,
  deleteApproval
} from '../controllers/approval.controller';
import { authMiddleware, managerMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authMiddleware, createApproval);
router.get('/', authMiddleware, getApprovals);
router.get('/:id', authMiddleware, getApprovalById);
router.patch('/:id/status', authMiddleware, managerMiddleware, updateApprovalStatus);
router.delete('/:id', authMiddleware, deleteApproval);

export default router;
