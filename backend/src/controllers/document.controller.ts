import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth.middleware';
import { FileStore } from '../utils/fileStore';
import { Document } from '../models/document.model';
import { User } from '../models/user.model';

const documentStore = new FileStore<Document>('documents.json');
const userStore = new FileStore<User>('users.json');

export const createDocument = (req: AuthRequest, res: Response) => {
  try {
    const user = userStore.findOne(u => u.id === req.user?.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    const { title, description, category, fileName, filePath, fileSize, isPublic = false } = req.body;

    const newDocument: Document = {
      id: uuidv4(),
      title,
      description,
      category,
      fileName,
      filePath,
      fileSize,
      uploaderId: user.id,
      uploaderName: user.name,
      department: user.department,
      isPublic,
      downloadCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    documentStore.add(newDocument);
    res.status(201).json({ message: '文档已上传', document: newDocument });
  } catch (error) {
    res.status(500).json({ message: '创建文档失败', error: String(error) });
  }
};

export const getDocuments = (req: AuthRequest, res: Response) => {
  try {
    const { category } = req.query;
    let documents = documentStore.read();

    // 普通员工只能看公开文档和自己上传的文档
    if (req.user?.role === 'employee') {
      documents = documents.filter(d => d.isPublic || d.uploaderId === req.user?.id);
    }

    // 按类别筛选
    if (category) {
      documents = documents.filter(d => d.category === category);
    }

    // 按创建时间倒序
    documents.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: '获取文档列表失败', error: String(error) });
  }
};

export const getDocumentById = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const document = documentStore.findOne(d => d.id === id);

    if (!document) {
      return res.status(404).json({ message: '文档不存在' });
    }

    // 权限检查
    if (req.user?.role === 'employee' && !document.isPublic && document.uploaderId !== req.user?.id) {
      return res.status(403).json({ message: '无权查看此文档' });
    }

    res.json(document);
  } catch (error) {
    res.status(500).json({ message: '获取文档详情失败', error: String(error) });
  }
};

export const downloadDocument = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const document = documentStore.findOne(d => d.id === id);

    if (!document) {
      return res.status(404).json({ message: '文档不存在' });
    }

    // 权限检查
    if (req.user?.role === 'employee' && !document.isPublic && document.uploaderId !== req.user?.id) {
      return res.status(403).json({ message: '无权下载此文档' });
    }

    // 增加下载次数
    documentStore.update(d => d.id === id, {
      downloadCount: document.downloadCount + 1
    });

    res.json({ message: '下载链接已生成', filePath: document.filePath });
  } catch (error) {
    res.status(500).json({ message: '下载文档失败', error: String(error) });
  }
};

export const updateDocument = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const document = documentStore.findOne(d => d.id === id);

    if (!document) {
      return res.status(404).json({ message: '文档不存在' });
    }

    // 只有上传者和管理员可以修改
    if (document.uploaderId !== req.user?.id && req.user?.role !== 'admin') {
      return res.status(403).json({ message: '无权修改此文档' });
    }

    const updatedDocument = documentStore.update(
      d => d.id === id,
      {
        ...req.body,
        updatedAt: new Date().toISOString()
      }
    );

    res.json({ message: '文档已更新', document: updatedDocument });
  } catch (error) {
    res.status(500).json({ message: '更新文档失败', error: String(error) });
  }
};

export const deleteDocument = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const document = documentStore.findOne(d => d.id === id);

    if (!document) {
      return res.status(404).json({ message: '文档不存在' });
    }

    // 只有上传者和管理员可以删除
    if (document.uploaderId !== req.user?.id && req.user?.role !== 'admin') {
      return res.status(403).json({ message: '无权删除此文档' });
    }

    documentStore.delete(d => d.id === id);
    res.json({ message: '文档已删除' });
  } catch (error) {
    res.status(500).json({ message: '删除文档失败', error: String(error) });
  }
};
