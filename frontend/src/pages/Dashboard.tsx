import React from 'react';
import { Card, Row, Col, Statistic, List, Tag } from 'antd';
import {
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  NotificationOutlined
} from '@ant-design/icons';
import { approvalService, Approval } from '../services/approval.service';
import { announcementService, Announcement } from '../services/announcement.service';

const Dashboard: React.FC = () => {
  const [approvals, setApprovals] = React.useState<Approval[]>([]);
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  React.useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [approvalsData, announcementsData] = await Promise.all([
        approvalService.getApprovals(),
        announcementService.getAnnouncements()
      ]);
      setApprovals(approvalsData);
      setAnnouncements(announcementsData.slice(0, 5));
    } catch (error) {
      console.error('加载数据失败', error);
    }
  };

  const pendingCount = approvals.filter(a => a.status === 'pending').length;
  const approvedCount = approvals.filter(a => a.status === 'approved').length;

  const statusColor: Record<string, string> = {
    pending: 'orange',
    approved: 'green',
    rejected: 'red',
    cancelled: 'gray'
  };

  const statusText: Record<string, string> = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝',
    cancelled: '已取消'
  };

  const priorityColor: Record<string, string> = {
    low: 'default',
    medium: 'blue',
    high: 'orange',
    urgent: 'red'
  };

  const priorityText: Record<string, string> = {
    low: '普通',
    medium: '中等',
    high: '重要',
    urgent: '紧急'
  };

  return (
    <div>
      <h2>欢迎回来，{user.name}</h2>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="我的申请"
              value={approvals.length}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待审批"
              value={pendingCount}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已通过"
              value={approvedCount}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="公告通知"
              value={announcements.length}
              prefix={<NotificationOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card title="最近审批" extra={<a href="/approvals">查看全部</a>}>
            <List
              dataSource={approvals.slice(0, 5)}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={item.title}
                    description={`提交时间: ${new Date(item.createdAt).toLocaleString()}`}
                  />
                  <Tag color={statusColor[item.status]}>
                    {statusText[item.status]}
                  </Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="最新公告" extra={<a href="/announcements">查看全部</a>}>
            <List
              dataSource={announcements}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={item.title}
                    description={`发布时间: ${item.publishedAt ? new Date(item.publishedAt).toLocaleString() : '未发布'}`}
                  />
                  <Tag color={priorityColor[item.priority]}>
                    {priorityText[item.priority]}
                  </Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
