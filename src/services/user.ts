import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080/api/v1'

// 创建axios实例
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 添加请求拦截器，自动添加token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 添加响应拦截器，处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export interface User {
  id: number
  username: string
  email: string
  role: 'admin' | 'user' | 'guest'
  status: 'active' | 'inactive' | 'banned'
  created_at: string
  updated_at: string
}

export interface CreateUserRequest {
  username: string
  email: string
  password: string
  role: 'admin' | 'user' | 'guest'
  status: 'active' | 'inactive' | 'banned'
}

export interface UpdateUserRequest {
  username?: string
  email?: string
  password?: string
  role?: 'admin' | 'user' | 'guest'
  status?: 'active' | 'inactive' | 'banned'
}

export interface UserListResponse {
  code: number
  message: string
  data: User[]
}

export interface UserResponse {
  code: number
  message: string
  data: User
}

// 获取用户列表
export const getUsers = async (): Promise<User[]> => {
  const response = await api.get<UserListResponse>('/users')
  return response.data.data
}

// 获取单个用户
export const getUser = async (id: number): Promise<User> => {
  const response = await api.get<UserResponse>(`/users/${id}`)
  return response.data.data
}

// 创建用户
export const createUser = async (userData: CreateUserRequest): Promise<User> => {
  const response = await api.post<UserResponse>('/users', userData)
  return response.data.data
}

// 更新用户
export const updateUser = async (id: number, userData: UpdateUserRequest): Promise<User> => {
  const response = await api.put<UserResponse>(`/users/${id}`, userData)
  return response.data.data
}

// 删除用户
export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/users/${id}`)
}

export default {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
}
