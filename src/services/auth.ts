import axios from 'axios';
import { LoginRequest, RegisterRequest, LoginResponse, ApiResponse, User } from '@/types/auth';

// 创建axios实例
const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加认证token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理认证错误
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // 清除本地存储的token
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // 重定向到登录页
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 认证服务类
class AuthService {
  // 用户注册
  async register(userData: RegisterRequest): Promise<ApiResponse<User>> {
    const response = await api.post('/auth/register', userData);
    return response.data;
  }

  // 用户登录
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  }

  // 用户登出
  async logout(): Promise<ApiResponse> {
    const response = await api.post('/auth/logout');
    return response.data;
  }

  // 获取当前用户信息
  async getProfile(): Promise<ApiResponse<User>> {
    const response = await api.get('/profile');
    return response.data;
  }

  // 更新用户信息
  async updateProfile(userData: Partial<User>): Promise<ApiResponse<User>> {
    const response = await api.put('/profile', userData);
    return response.data;
  }

  // 检查是否已登录
  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  }

  // 获取当前用户
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error('解析用户信息失败:', error);
        return null;
      }
    }
    return null;
  }

  // 获取token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // 设置认证信息
  setAuth(token: string, user: User): void {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }

  // 清除认证信息
  clearAuth(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
}

// 导出认证服务实例
export const authService = new AuthService();
export default api;
