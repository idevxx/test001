import React from 'react';
import { Table, Button, Tag, Space, Modal, Form, Input, Select, Switch, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { announcementService, Announcement } from '../services/announcement.service';

const { TextArea } = Input;
const { Option } = Select;

const Announcements: React.FC = () => {
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [form] = Form.useForm();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  React.useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      const data = await announcementService.getAnnouncements();
      setAnnouncements(data);
    } catch (error) {
      console.error('加载公告列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (values: any) => {
    try {
      await announcementService.createAnnouncement(values);
      message.success('公告已创建');
      setIsModalOpen(false);
      form.resetFields();
      loadAnnouncements();
    } catch (error) {
      console.error('创建公告失败', error);
    }
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: '确认删除此公告？',
      onOk: async () => {
        try {
          await announcementService.deleteAnnouncement(id);
          message.success('公告已删除');
          loadAnnouncements();
        } catch (error) {
          console.error('删除公告失败', error);
        }
      }
    });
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

  const columns = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title'
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={priorityColor[priority]}>{priorityText[priority]}</Tag>
      )
    },
    {
      title: '作者',
      dataIndex: 'authorName',
      key: 'authorName'
    },
    {
      title: '状态',
      dataIndex: 'isPublished',
      key: 'isPublished',
      render: (isPublished: boolean) => (
        <Tag color={isPublished ? 'green' : 'default'}>
          {isPublished ? '已发布' : '草稿'}
        </Tag>
      )
    },
    {
      title: '发布时间',
      dataIndex: 'publishedAt',
      key: 'publishedAt',
      render: (text: string) => text ? new Date(text).toLocaleString() : '-'
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Announcement) => (
        <Space>
          {(user.role !== 'employee' && (record.authorId === user.id || user.role === 'admin')) && (
            <Button
              type="link"
              danger
              onClick={() => handleDelete(record.id)}
            >
              删除
            </Button>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>公告管理</h2>
        {user.role !== 'employee' && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsModalOpen(true)}
          >
            发布公告
          </Button>
        )}
      </div>

      <Table
        columns={columns}
        dataSource={announcements}
        rowKey="id"
        loading={loading}
        expandable={{
          expandedRowRender: (record) => <p style={{ margin: 0 }}>{record.content}</p>
        }}
      />

      <Modal
        title="发布公告"
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input placeholder="请输入公告标题" />
          </Form.Item>

          <Form.Item name="content" label="内容" rules={[{ required: true }]}>
            <TextArea rows={6} placeholder="请输入公告内容" />
          </Form.Item>

          <Form.Item name="priority" label="优先级" rules={[{ required: true }]} initialValue="medium">
            <Select>
              <Option value="low">普通</Option>
              <Option value="medium">中等</Option>
              <Option value="high">重要</Option>
              <Option value="urgent">紧急</Option>
            </Select>
          </Form.Item>

          <Form.Item name="isPublished" label="立即发布" valuePropName="checked" initialValue={true}>
            <Switch />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                发布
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

export default Announcements;
