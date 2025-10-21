import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth.middleware';
import { FileStore } from '../utils/fileStore';
import { Announcement } from '../models/announcement.model';
import { User } from '../models/user.model';

const announcementStore = new FileStore<Announcement>('announcements.json');
const userStore = new FileStore<User>('users.json');

export const createAnnouncement = (req: AuthRequest, res: Response) => {
  try {
    const user = userStore.findOne(u => u.id === req.user?.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    const { title, content, priority = 'medium', isPublished = false } = req.body;

    const newAnnouncement: Announcement = {
      id: uuidv4(),
      title,
      content,
      priority,
      authorId: user.id,
      authorName: user.name,
      isPublished,
      publishedAt: isPublished ? new Date().toISOString() : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachments: req.body.attachments || []
    };

    announcementStore.add(newAnnouncement);
    res.status(201).json({ message: '公告已创建', announcement: newAnnouncement });
  } catch (error) {
    res.status(500).json({ message: '创建公告失败', error: String(error) });
  }
};

export const getAnnouncements = (req: AuthRequest, res: Response) => {
  try {
    let announcements = announcementStore.read();

    // 普通员工只能看已发布的公告
    if (req.user?.role === 'employee') {
      announcements = announcements.filter(a => a.isPublished);
    }

    // 按发布时间倒序
    announcements.sort((a, b) => {
      const timeA = a.publishedAt || a.createdAt;
      const timeB = b.publishedAt || b.createdAt;
      return new Date(timeB).getTime() - new Date(timeA).getTime();
    });

    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: '获取公告列表失败', error: String(error) });
  }
};

export const getAnnouncementById = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const announcement = announcementStore.findOne(a => a.id === id);

    if (!announcement) {
      return res.status(404).json({ message: '公告不存在' });
    }

    // 普通员工只能看已发布的公告
    if (req.user?.role === 'employee' && !announcement.isPublished) {
      return res.status(403).json({ message: '无权查看未发布的公告' });
    }

    res.json(announcement);
  } catch (error) {
    res.status(500).json({ message: '获取公告详情失败', error: String(error) });
  }
};

export const updateAnnouncement = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const announcement = announcementStore.findOne(a => a.id === id);

    if (!announcement) {
      return res.status(404).json({ message: '公告不存在' });
    }

    // 只有作者和管理员可以修改
    if (announcement.authorId !== req.user?.id && req.user?.role !== 'admin') {
      return res.status(403).json({ message: '无权修改此公告' });
    }

    const updates: Partial<Announcement> = {
      ...req.body,
      updatedAt: new Date().toISOString()
    };

    // 如果从未发布变为发布，设置发布时间
    if (req.body.isPublished && !announcement.isPublished) {
      updates.publishedAt = new Date().toISOString();
    }

    const updatedAnnouncement = announcementStore.update(a => a.id === id, updates);
    res.json({ message: '公告已更新', announcement: updatedAnnouncement });
  } catch (error) {
    res.status(500).json({ message: '更新公告失败', error: String(error) });
  }
};

export const deleteAnnouncement = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const announcement = announcementStore.findOne(a => a.id === id);

    if (!announcement) {
      return res.status(404).json({ message: '公告不存在' });
    }

    // 只有作者和管理员可以删除
    if (announcement.authorId !== req.user?.id && req.user?.role !== 'admin') {
      return res.status(403).json({ message: '无权删除此公告' });
    }

    announcementStore.delete(a => a.id === id);
    res.json({ message: '公告已删除' });
  } catch (error) {
    res.status(500).json({ message: '删除公告失败', error: String(error) });
  }
};
