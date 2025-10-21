# OA 办公自动化系统

一个基于 React + TypeScript + Node.js 开发的现代化办公自动化系统。

## 功能特性

### 核心功能模块

1. **用户认证系统**
   - 用户登录/注册
   - JWT Token 认证
   - 角色权限管理（管理员、经理、员工）

2. **审批流程管理**
   - 请假申请
   - 报销申请
   - 出差申请
   - 其他审批
   - 审批状态跟踪
   - 审批历史记录

3. **公告通知系统**
   - 公告发布
   - 优先级标记（普通、中等、重要、紧急）
   - 公开/草稿状态管理

4. **文档管理系统**
   - 文档上传/下载
   - 文档分类（政策制度、流程规范、模板表格、报告总结）
   - 权限控制（公开/私有）
   - 下载统计

5. **工作台仪表盘**
   - 数据统计展示
   - 最近审批列表
   - 最新公告预览

## 技术栈

### 后端技术

- **Node.js** - 运行环境
- **Express** - Web 框架
- **TypeScript** - 类型安全
- **JSON文件存储** - 数据持久化
- **JWT** - 身份认证
- **bcryptjs** - 密码加密

### 前端技术

- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Ant Design 5** - UI 组件库
- **React Router 6** - 路由管理
- **Axios** - HTTP 客户端
- **Vite** - 构建工具

## 项目结构

```
├── backend/                 # 后端代码
│   ├── src/
│   │   ├── controllers/    # 控制器
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由定义
│   │   ├── middleware/     # 中间件
│   │   ├── utils/          # 工具函数
│   │   ├── data/           # 数据存储目录
│   │   └── server.ts       # 服务器入口
│   ├── package.json
│   └── tsconfig.json
├── frontend/               # 前端代码
│   ├── src/
│   │   ├── components/    # 通用组件
│   │   ├── pages/         # 页面组件
│   │   ├── services/      # API 服务
│   │   ├── utils/         # 工具函数
│   │   ├── App.tsx        # 应用主组件
│   │   └── main.tsx       # 应用入口
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
└── README.md
```

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 配置环境变量

在 `backend` 目录下创建 `.env` 文件：

```bash
cd backend
cp .env.example .env
```

编辑 `.env` 文件，配置以下参数：

```env
PORT=3000
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

### 启动服务

#### 开发模式

```bash
# 启动后端服务（在 backend 目录下）
cd backend
npm run dev

# 启动前端服务（在新终端中，在 frontend 目录下）
cd frontend
npm run dev
```

后端服务将运行在: http://localhost:3000
前端服务将运行在: http://localhost:5173

#### 生产模式

```bash
# 构建后端
cd backend
npm run build
npm start

# 构建前端
cd frontend
npm run build
npm run preview
```

## 默认账号

系统会自动创建默认管理员账号：

- 用户名: `admin`
- 密码: `admin123`

## API 文档

### 认证接口

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 审批接口

- `GET /api/approvals` - 获取审批列表
- `GET /api/approvals/:id` - 获取审批详情
- `POST /api/approvals` - 创建审批
- `PATCH /api/approvals/:id/status` - 更新审批状态
- `DELETE /api/approvals/:id` - 删除审批

### 公告接口

- `GET /api/announcements` - 获取公告列表
- `GET /api/announcements/:id` - 获取公告详情
- `POST /api/announcements` - 创建公告
- `PUT /api/announcements/:id` - 更新公告
- `DELETE /api/announcements/:id` - 删除公告

### 文档接口

- `GET /api/documents` - 获取文档列表
- `GET /api/documents/:id` - 获取文档详情
- `POST /api/documents` - 上传文档
- `PUT /api/documents/:id` - 更新文档
- `DELETE /api/documents/:id` - 删除文档
- `GET /api/documents/:id/download` - 下载文档

## 角色权限说明

### 管理员（admin）
- 所有功能的完全访问权限
- 可以管理所有用户的审批、公告、文档

### 经理（manager）
- 可以审批员工的申请
- 可以发布公告
- 可以管理部门文档

### 员工（employee）
- 可以提交审批申请
- 可以查看已发布的公告
- 可以上传和下载文档

## 开发说明

### 添加新的功能模块

1. 在 `backend/src/models/` 创建数据模型
2. 在 `backend/src/controllers/` 创建控制器
3. 在 `backend/src/routes/` 创建路由
4. 在 `frontend/src/services/` 创建 API 服务
5. 在 `frontend/src/pages/` 创建页面组件
6. 在 `frontend/src/App.tsx` 中添加路由

### 代码规范

- 使用 TypeScript 严格模式
- 遵循 ESLint 规则
- 组件使用函数式组件
- 使用 React Hooks

## 常见问题

### 1. 端口被占用

修改 `backend/.env` 中的 `PORT` 或 `frontend/vite.config.ts` 中的端口配置。

### 2. 数据丢失

数据存储在 `backend/src/data/` 目录下的 JSON 文件中，注意备份。

### 3. 登录失败

检查后端服务是否正常运行，JWT_SECRET 是否配置正确。

## 未来规划

- [ ] 集成真实的数据库（MySQL/MongoDB）
- [ ] 添加文件上传功能
- [ ] 实现实时消息通知
- [ ] 添加数据导出功能
- [ ] 移动端适配
- [ ] 单元测试覆盖
- [ ] Docker 容器化部署

## 许可证

MIT License

## 联系方式

如有问题或建议，欢迎提交 Issue。
