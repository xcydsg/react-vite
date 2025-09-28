import api from './auth';
import { TransactionListResponse, TransactionStats, TransactionApiResponse } from '@/types/transaction';

// 交易API服务
export const transactionService = {
  // 获取用户的交易记录
  getMyTransactions: async (page: number = 1, pageSize: number = 10): Promise<TransactionApiResponse<TransactionListResponse>> => {
    const response = await api.get(`/transactions/my?page=${page}&page_size=${pageSize}`);
    return response.data;
  },

  // 获取所有交易记录（管理员）
  getAllTransactions: async (page: number = 1, pageSize: number = 10): Promise<TransactionApiResponse<TransactionListResponse>> => {
    const response = await api.get(`/transactions/all?page=${page}&page_size=${pageSize}`);
    return response.data;
  },

  // 获取交易统计信息（管理员）
  getTransactionStats: async (): Promise<TransactionApiResponse<TransactionStats>> => {
    const response = await api.get('/transactions/stats');
    return response.data;
  },
};
