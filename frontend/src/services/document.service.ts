import request from '../utils/request';

export interface Document {
  id: string;
  title: string;
  description: string;
  category: 'policy' | 'procedure' | 'template' | 'report' | 'other';
  fileName: string;
  filePath: string;
  fileSize: number;
  uploaderId: string;
  uploaderName: string;
  department: string;
  isPublic: boolean;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}

export const documentService = {
  getDocuments: (params?: { category?: string }) => {
    return request.get<any, Document[]>('/documents', { params });
  },

  getDocumentById: (id: string) => {
    return request.get<any, Document>(`/documents/${id}`);
  },

  createDocument: (data: Partial<Document>) => {
    return request.post('/documents', data);
  },

  updateDocument: (id: string, data: Partial<Document>) => {
    return request.put(`/documents/${id}`, data);
  },

  deleteDocument: (id: string) => {
    return request.delete(`/documents/${id}`);
  },

  downloadDocument: (id: string) => {
    return request.get(`/documents/${id}/download`);
  }
};
