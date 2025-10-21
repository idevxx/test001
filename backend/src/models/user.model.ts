export interface User {
  id: string;
  username: string;
  password: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'employee';
  department: string;
  createdAt: string;
}

export interface UserResponse {
  id: string;
  username: string;
  email: string;
  name: string;
  role: string;
  department: string;
  createdAt: string;
}

export const toUserResponse = (user: User): UserResponse => {
  const { password, ...userResponse } = user;
  return userResponse;
};
