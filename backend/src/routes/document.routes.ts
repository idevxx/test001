import { Router } from 'express';
import {
  createDocument,
  getDocuments,
  getDocumentById,
  downloadDocument,
  updateDocument,
  deleteDocument
} from '../controllers/document.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authMiddleware, createDocument);
router.get('/', authMiddleware, getDocuments);
router.get('/:id', authMiddleware, getDocumentById);
router.get('/:id/download', authMiddleware, downloadDocument);
router.put('/:id', authMiddleware, updateDocument);
router.delete('/:id', authMiddleware, deleteDocument);

export default router;
