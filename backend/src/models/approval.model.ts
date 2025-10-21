export type ApprovalType = 'leave' | 'expense' | 'travel' | 'other';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface Approval {
  id: string;
  type: ApprovalType;
  title: string;
  content: string;
  applicantId: string;
  applicantName: string;
  department: string;
  status: ApprovalStatus;
  approverId?: string;
  approverName?: string;
  approvalComment?: string;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
  // 特定类型的额外字段
  leaveStartDate?: string;
  leaveEndDate?: string;
  leaveDays?: number;
  expenseAmount?: number;
  expenseCategory?: string;
  travelDestination?: string;
  travelStartDate?: string;
  travelEndDate?: string;
}
