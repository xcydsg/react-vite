import api from './auth';
import { NFT, NFTStats } from '@/types/nft';
import { ApiResponse } from '@/types/auth';

// NFT列表响应类型
export interface NFTListResponse {
  nfts: NFT[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
  };
}

// 管理员NFT API服务
export const adminNftService = {
  // 获取所有NFT（管理员）
  getAllNFTs: async (page: number = 1, pageSize: number = 10): Promise<ApiResponse<NFTListResponse>> => {
    const response = await api.get(`/nfts/all?page=${page}&page_size=${pageSize}`);
    return response.data;
  },

  // 获取NFT统计信息（管理员）
  getNFTStats: async (): Promise<ApiResponse<NFTStats>> => {
    const response = await api.get('/nfts/stats');
    return response.data;
  },
};
