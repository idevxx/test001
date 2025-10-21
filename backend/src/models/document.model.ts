export type DocumentCategory = 'policy' | 'procedure' | 'template' | 'report' | 'other';

export interface Document {
  id: string;
  title: string;
  description: string;
  category: DocumentCategory;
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
