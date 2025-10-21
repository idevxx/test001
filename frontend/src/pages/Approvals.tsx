import React from 'react';
import { Table, Button, Tag, Space, Modal, Form, Input, Select, DatePicker, InputNumber, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { approvalService, Approval } from '../services/approval.service';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

const Approvals: React.FC = () => {
  const [approvals, setApprovals] = React.useState<Approval[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [form] = Form.useForm();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  React.useEffect(() => {
    loadApprovals();
  }, []);

  const loadApprovals = async () => {
    try {
      setLoading(true);
      const data = await approvalService.getApprovals();
      setApprovals(data);
    } catch (error) {
      console.error('加载审批列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (values: any) => {
    try {
      const data: any = {
        type: values.type,
        title: values.title,
        content: values.content
      };

      if (values.type === 'leave') {
        data.leaveStartDate = values.leaveStartDate.toISOString();
        data.leaveEndDate = values.leaveEndDate.toISOString();
        data.leaveDays = values.leaveDays;
      } else if (values.type === 'expense') {
        data.expenseAmount = values.expenseAmount;
        data.expenseCategory = values.expenseCategory;
      } else if (values.type === 'travel') {
        data.travelDestination = values.travelDestination;
        data.travelStartDate = values.travelStartDate.toISOString();
        data.travelEndDate = values.travelEndDate.toISOString();
      }

      await approvalService.createApproval(data);
      message.success('审批申请已提交');
      setIsModalOpen(false);
      form.resetFields();
      loadApprovals();
    } catch (error) {
      console.error('提交审批失败', error);
    }
  };

  const handleApprove = async (id: string, status: string) => {
    Modal.confirm({
      title: `确认${status === 'approved' ? '通过' : '拒绝'}此审批？`,
      content: status === 'rejected' ? (
        <Input.TextArea placeholder="请输入拒绝原因" id="rejectReason" />
      ) : null,
      onOk: async () => {
        try {
          const comment = status === 'rejected'
            ? (document.getElementById('rejectReason') as HTMLTextAreaElement)?.value
            : undefined;
          await approvalService.updateApprovalStatus(id, status, comment);
          message.success('审批已处理');
          loadApprovals();
        } catch (error) {
          console.error('处理审批失败', error);
        }
      }
    });
  };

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

  const typeText: Record<string, string> = {
    leave: '请假',
    expense: '报销',
    travel: '出差',
    other: '其他'
  };

  const columns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => typeText[type]
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title'
    },
    {
      title: '申请人',
      dataIndex: 'applicantName',
      key: 'applicantName'
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={statusColor[status]}>{statusText[status]}</Tag>
      )
    },
    {
      title: '提交时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => new Date(text).toLocaleString()
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Approval) => (
        <Space>
          {user.role !== 'employee' && record.status === 'pending' && (
            <>
              <Button
                type="link"
                onClick={() => handleApprove(record.id, 'approved')}
              >
                通过
              </Button>
              <Button
                type="link"
                danger
                onClick={() => handleApprove(record.id, 'rejected')}
              >
                拒绝
              </Button>
            </>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>审批管理</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsModalOpen(true)}
        >
          新建审批
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={approvals}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title="新建审批"
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="type" label="审批类型" rules={[{ required: true }]}>
            <Select placeholder="请选择审批类型">
              <Option value="leave">请假</Option>
              <Option value="expense">报销</Option>
              <Option value="travel">出差</Option>
              <Option value="other">其他</Option>
            </Select>
          </Form.Item>

          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input placeholder="请输入标题" />
          </Form.Item>

          <Form.Item name="content" label="申请内容" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="请输入申请内容" />
          </Form.Item>

          <Form.Item noStyle shouldUpdate={(prev, curr) => prev.type !== curr.type}>
            {({ getFieldValue }) => {
              const type = getFieldValue('type');
              if (type === 'leave') {
                return (
                  <>
                    <Form.Item name="leaveStartDate" label="开始日期" rules={[{ required: true }]}>
                      <DatePicker style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item name="leaveEndDate" label="结束日期" rules={[{ required: true }]}>
                      <DatePicker style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item name="leaveDays" label="请假天数" rules={[{ required: true }]}>
                      <InputNumber min={0.5} step={0.5} style={{ width: '100%' }} />
                    </Form.Item>
                  </>
                );
              } else if (type === 'expense') {
                return (
                  <>
                    <Form.Item name="expenseAmount" label="报销金额" rules={[{ required: true }]}>
                      <InputNumber min={0} step={0.01} style={{ width: '100%' }} prefix="¥" />
                    </Form.Item>
                    <Form.Item name="expenseCategory" label="报销类别" rules={[{ required: true }]}>
                      <Select placeholder="请选择报销类别">
                        <Option value="travel">差旅费</Option>
                        <Option value="office">办公用品</Option>
                        <Option value="communication">通讯费</Option>
                        <Option value="other">其他</Option>
                      </Select>
                    </Form.Item>
                  </>
                );
              } else if (type === 'travel') {
                return (
                  <>
                    <Form.Item name="travelDestination" label="出差目的地" rules={[{ required: true }]}>
                      <Input placeholder="请输入出差目的地" />
                    </Form.Item>
                    <Form.Item name="travelStartDate" label="开始日期" rules={[{ required: true }]}>
                      <DatePicker style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item name="travelEndDate" label="结束日期" rules={[{ required: true }]}>
                      <DatePicker style={{ width: '100%' }} />
                    </Form.Item>
                  </>
                );
              }
              return null;
            }}
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                提交
              </Button>
              <Button onClick={() => {
                setIsModalOpen(false);
                form.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Approvals;
