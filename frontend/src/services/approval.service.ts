import request from '../utils/request';

export interface Approval {
  id: string;
  type: 'leave' | 'expense' | 'travel' | 'other';
  title: string;
  content: string;
  applicantId: string;
  applicantName: string;
  department: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  approverId?: string;
  approverName?: string;
  approvalComment?: string;
  createdAt: string;
  updatedAt: string;
  leaveStartDate?: string;
  leaveEndDate?: string;
  leaveDays?: number;
  expenseAmount?: number;
  expenseCategory?: string;
  travelDestination?: string;
  travelStartDate?: string;
  travelEndDate?: string;
}

export const approvalService = {
  getApprovals: (params?: { status?: string; type?: string }) => {
    return request.get<any, Approval[]>('/approvals', { params });
  },

  getApprovalById: (id: string) => {
    return request.get<any, Approval>(`/approvals/${id}`);
  },

  createApproval: (data: Partial<Approval>) => {
    return request.post('/approvals', data);
  },

  updateApprovalStatus: (id: string, status: string, comment?: string) => {
    return request.patch(`/approvals/${id}/status`, { status, comment });
  },

  deleteApproval: (id: string) => {
    return request.delete(`/approvals/${id}`);
  }
};
