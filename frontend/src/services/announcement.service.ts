import request from '../utils/request';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  authorId: string;
  authorName: string;
  isPublished: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const announcementService = {
  getAnnouncements: () => {
    return request.get<any, Announcement[]>('/announcements');
  },

  getAnnouncementById: (id: string) => {
    return request.get<any, Announcement>(`/announcements/${id}`);
  },

  createAnnouncement: (data: Partial<Announcement>) => {
    return request.post('/announcements', data);
  },

  updateAnnouncement: (id: string, data: Partial<Announcement>) => {
    return request.put(`/announcements/${id}`, data);
  },

  deleteAnnouncement: (id: string) => {
    return request.delete(`/announcements/${id}`);
  }
};
