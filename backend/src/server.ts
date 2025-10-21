import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import approvalRoutes from './routes/approval.routes';
import announcementRoutes from './routes/announcement.routes';
import documentRoutes from './routes/document.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/documents', documentRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'OA系统运行正常' });
});

// 根路由
app.get('/', (req, res) => {
  res.json({
    message: '欢迎使用OA办公自动化系统',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      approvals: '/api/approvals',
      announcements: '/api/announcements',
      documents: '/api/documents'
    }
  });
});

// 错误处理
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ message: '服务器内部错误', error: err.message });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ message: '接口不存在' });
});

app.listen(PORT, () => {
  console.log(`🚀 OA系统后端服务器运行在 http://localhost:${PORT}`);
  console.log(`📚 API文档: http://localhost:${PORT}/`);
  console.log(`💡 默认管理员账号: admin / admin123`);
});
