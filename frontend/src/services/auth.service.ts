import request from '../utils/request';

export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  username: string;
  password: string;
  email: string;
  name: string;
  department?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  role: string;
  department: string;
  createdAt: string;
}

export const authService = {
  login: (params: LoginParams) => {
    return request.post('/auth/login', params);
  },

  register: (params: RegisterParams) => {
    return request.post('/auth/register', params);
  },

  getCurrentUser: () => {
    return request.get<any, User>('/auth/me');
  }
};
