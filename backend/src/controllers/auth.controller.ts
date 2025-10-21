import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { FileStore } from '../utils/fileStore';
import { User, toUserResponse } from '../models/user.model';

const userStore = new FileStore<User>('users.json');

// 初始化管理员账户
const initAdmin = () => {
  const users = userStore.read();
  if (users.length === 0) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    userStore.add({
      id: uuidv4(),
      username: 'admin',
      password: hashedPassword,
      email: 'admin@oa.com',
      name: '系统管理员',
      role: 'admin',
      department: '管理部',
      createdAt: new Date().toISOString()
    });
  }
};

initAdmin();

export const register = async (req: Request, res: Response) => {
  try {
    const { username, password, email, name, department, role = 'employee' } = req.body;

    if (!username || !password || !email || !name) {
      return res.status(400).json({ message: '请填写所有必填字段' });
    }

    const existingUser = userStore.findOne(u => u.username === username || u.email === email);
    if (existingUser) {
      return res.status(400).json({ message: '用户名或邮箱已存在' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser: User = {
      id: uuidv4(),
      username,
      password: hashedPassword,
      email,
      name,
      role: role as 'admin' | 'manager' | 'employee',
      department: department || '未分配',
      createdAt: new Date().toISOString()
    };

    userStore.add(newUser);
    res.status(201).json({
      message: '注册成功',
      user: toUserResponse(newUser)
    });
  } catch (error) {
    res.status(500).json({ message: '注册失败', error: String(error) });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: '请提供用户名和密码' });
    }

    const user = userStore.findOne(u => u.username === username);
    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const secret = process.env.JWT_SECRET || 'default_secret';
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      secret,
      { expiresIn: '24h' }
    );

    res.json({
      message: '登录成功',
      token,
      user: toUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: '登录失败', error: String(error) });
  }
};

export const getCurrentUser = (req: any, res: Response) => {
  try {
    const user = userStore.findOne(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    res.json(toUserResponse(user));
  } catch (error) {
    res.status(500).json({ message: '获取用户信息失败', error: String(error) });
  }
};
