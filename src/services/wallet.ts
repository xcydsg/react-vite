import axios from 'axios';
import { 
  Wallet, 
  CreateWalletRequest, 
  TransferRequest, 
  UpdateBalanceRequest,
  WalletApiResponse,
  TransferResponse
} from '@/types/wallet';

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

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 钱包API服务
export const walletService = {
  // 创建钱包
  createWallet: async (data: CreateWalletRequest): Promise<WalletApiResponse<Wallet>> => {
    const response = await api.post('/wallets', data);
    return response.data;
  },

  // 获取用户的所有钱包
  getWallets: async (userId: number): Promise<WalletApiResponse<Wallet[]>> => {
    const response = await api.get(`/wallets?user_id=${userId}`);
    return response.data;
  },

  // 获取单个钱包信息
  getWallet: async (walletId: number): Promise<WalletApiResponse<Wallet>> => {
    const response = await api.get(`/wallets/${walletId}`);
    return response.data;
  },

  // 更新钱包余额
  updateBalance: async (walletId: number, data: UpdateBalanceRequest): Promise<WalletApiResponse<Wallet>> => {
    const response = await api.put(`/wallets/${walletId}/balance`, data);
    return response.data;
  },

  // 删除钱包
  deleteWallet: async (walletId: number): Promise<WalletApiResponse> => {
    const response = await api.delete(`/wallets/${walletId}`);
    return response.data;
  },

  // 转账HQCoin
  transferHQCoin: async (data: TransferRequest): Promise<WalletApiResponse<TransferResponse>> => {
    const response = await api.post('/wallets/transfer-hqcoin', data);
    return response.data;
  },

  // 验证以太坊地址格式
  validateAddress: (address: string): boolean => {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  },

  // 验证私钥格式
  validatePrivateKey: (privateKey: string): boolean => {
    const cleanKey = privateKey.startsWith('0x') ? privateKey.slice(2) : privateKey;
    return /^[a-fA-F0-9]{64}$/.test(cleanKey);
  },

  // 格式化ETH余额显示
  formatBalance: (balance: string): string => {
    const num = parseFloat(balance);
    if (num === 0) return '0.000000';
    if (num < 0.000001) return '< 0.000001';
    return num.toFixed(6);
  },

  // 格式化HQCoin余额显示（从Wei转换为Ether）
  formatHQCoinBalance: (balance: string): string => {
    try {
      // 将Wei转换为Ether (1 Ether = 10^18 Wei)
      const wei = BigInt(balance);
      const divisor = BigInt(10 ** 18);
      
      // 计算整数部分和小数部分
      const wholePart = wei / divisor;
      const fractionalPart = wei % divisor;
      
      // 将小数部分转换为小数
      const fractionalDecimal = Number(fractionalPart) / Number(divisor);
      
      // 组合结果
      const totalEther = Number(wholePart) + fractionalDecimal;
      
      if (totalEther === 0) return '0.00';
      if (totalEther < 0.01) return '< 0.01';
      return totalEther.toFixed(2);
    } catch (error) {
      console.error('格式化HQCoin余额失败:', error);
      return '0.00';
    }
  },

  // 截断地址显示
  truncateAddress: (address: string): string => {
    if (address.length <= 10) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  },

  // 复制到剪贴板
  copyToClipboard: async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // 降级方案
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        document.body.removeChild(textArea);
        return true;
      } catch (err) {
        document.body.removeChild(textArea);
        return false;
      }
    }
  }
};
