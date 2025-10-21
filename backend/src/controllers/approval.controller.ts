import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth.middleware';
import { FileStore } from '../utils/fileStore';
import { Approval } from '../models/approval.model';
import { User } from '../models/user.model';

const approvalStore = new FileStore<Approval>('approvals.json');
const userStore = new FileStore<User>('users.json');

export const createApproval = (req: AuthRequest, res: Response) => {
  try {
    const user = userStore.findOne(u => u.id === req.user?.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    const newApproval: Approval = {
      id: uuidv4(),
      ...req.body,
      applicantId: user.id,
      applicantName: user.name,
      department: user.department,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    approvalStore.add(newApproval);
    res.status(201).json({ message: '审批申请已提交', approval: newApproval });
  } catch (error) {
    res.status(500).json({ message: '创建审批失败', error: String(error) });
  }
};

export const getApprovals = (req: AuthRequest, res: Response) => {
  try {
    const { status, type } = req.query;
    let approvals = approvalStore.read();

    // 普通员工只能看自己的申请
    if (req.user?.role === 'employee') {
      approvals = approvals.filter(a => a.applicantId === req.user?.id);
    }

    // 筛选
    if (status) {
      approvals = approvals.filter(a => a.status === status);
    }
    if (type) {
      approvals = approvals.filter(a => a.type === type);
    }

    // 按创建时间倒序
    approvals.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(approvals);
  } catch (error) {
    res.status(500).json({ message: '获取审批列表失败', error: String(error) });
  }
};

export const getApprovalById = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const approval = approvalStore.findOne(a => a.id === id);

    if (!approval) {
      return res.status(404).json({ message: '审批不存在' });
    }

    // 权限检查
    if (req.user?.role === 'employee' && approval.applicantId !== req.user?.id) {
      return res.status(403).json({ message: '无权查看此审批' });
    }

    res.json(approval);
  } catch (error) {
    res.status(500).json({ message: '获取审批详情失败', error: String(error) });
  }
};

export const updateApprovalStatus = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;

    // 只有管理员和经理可以审批
    if (req.user?.role === 'employee') {
      return res.status(403).json({ message: '无权审批' });
    }

    const user = userStore.findOne(u => u.id === req.user?.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    const updatedApproval = approvalStore.update(
      a => a.id === id,
      {
        status,
        approverId: user.id,
        approverName: user.name,
        approvalComment: comment,
        updatedAt: new Date().toISOString()
      }
    );

    if (!updatedApproval) {
      return res.status(404).json({ message: '审批不存在' });
    }

    res.json({ message: '审批状态已更新', approval: updatedApproval });
  } catch (error) {
    res.status(500).json({ message: '更新审批状态失败', error: String(error) });
  }
};

export const deleteApproval = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const approval = approvalStore.findOne(a => a.id === id);

    if (!approval) {
      return res.status(404).json({ message: '审批不存在' });
    }

    // 只有申请人可以删除自己的待审批申请
    if (approval.applicantId !== req.user?.id || approval.status !== 'pending') {
      return res.status(403).json({ message: '无权删除此审批' });
    }

    approvalStore.delete(a => a.id === id);
    res.json({ message: '审批已删除' });
  } catch (error) {
    res.status(500).json({ message: '删除审批失败', error: String(error) });
  }
};
