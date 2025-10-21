import React from 'react';
import { Table, Button, Tag, Space, Modal, Form, Input, Select, Switch, message } from 'antd';
import { PlusOutlined, DownloadOutlined } from '@ant-design/icons';
import { documentService, Document } from '../services/document.service';

const { TextArea } = Input;
const { Option } = Select;

const Documents: React.FC = () => {
  const [documents, setDocuments] = React.useState<Document[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [form] = Form.useForm();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  React.useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const data = await documentService.getDocuments();
      setDocuments(data);
    } catch (error) {
      console.error('加载文档列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (values: any) => {
    try {
      const data = {
        ...values,
        fileName: values.title + '.pdf',
        filePath: '/uploads/' + Date.now() + '.pdf',
        fileSize: Math.floor(Math.random() * 1000000) // 模拟文件大小
      };
      await documentService.createDocument(data);
      message.success('文档已上传');
      setIsModalOpen(false);
      form.resetFields();
      loadDocuments();
    } catch (error) {
      console.error('上传文档失败', error);
    }
  };

  const handleDownload = async (id: string, title: string) => {
    try {
      await documentService.downloadDocument(id);
      message.success(`正在下载 ${title}`);
      loadDocuments(); // 刷新下载次数
    } catch (error) {
      console.error('下载文档失败', error);
    }
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: '确认删除此文档？',
      onOk: async () => {
        try {
          await documentService.deleteDocument(id);
          message.success('文档已删除');
          loadDocuments();
        } catch (error) {
          console.error('删除文档失败', error);
        }
      }
    });
  };

  const categoryText: Record<string, string> = {
    policy: '政策制度',
    procedure: '流程规范',
    template: '模板表格',
    report: '报告总结',
    other: '其他'
  };

  const columns = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title'
    },
    {
      title: '类别',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => categoryText[category]
    },
    {
      title: '上传者',
      dataIndex: 'uploaderName',
      key: 'uploaderName'
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department'
    },
    {
      title: '权限',
      dataIndex: 'isPublic',
      key: 'isPublic',
      render: (isPublic: boolean) => (
        <Tag color={isPublic ? 'green' : 'orange'}>
          {isPublic ? '公开' : '私有'}
        </Tag>
      )
    },
    {
      title: '下载次数',
      dataIndex: 'downloadCount',
      key: 'downloadCount'
    },
    {
      title: '上传时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => new Date(text).toLocaleString()
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Document) => (
        <Space>
          <Button
            type="link"
            icon={<DownloadOutlined />}
            onClick={() => handleDownload(record.id, record.title)}
          >
            下载
          </Button>
          {(record.uploaderId === user.id || user.role === 'admin') && (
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
        <h2>文档管理</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsModalOpen(true)}
        >
          上传文档
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={documents}
        rowKey="id"
        loading={loading}
        expandable={{
          expandedRowRender: (record) => (
            <p style={{ margin: 0 }}>
              <strong>描述：</strong>{record.description}
            </p>
          )
        }}
      />

      <Modal
        title="上传文档"
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input placeholder="请输入文档标题" />
          </Form.Item>

          <Form.Item name="description" label="描述" rules={[{ required: true }]}>
            <TextArea rows={3} placeholder="请输入文档描述" />
          </Form.Item>

          <Form.Item name="category" label="类别" rules={[{ required: true }]}>
            <Select placeholder="请选择文档类别">
              <Option value="policy">政策制度</Option>
              <Option value="procedure">流程规范</Option>
              <Option value="template">模板表格</Option>
              <Option value="report">报告总结</Option>
              <Option value="other">其他</Option>
            </Select>
          </Form.Item>

          <Form.Item name="isPublic" label="公开文档" valuePropName="checked" initialValue={false}>
            <Switch />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                上传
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

export default Documents;
