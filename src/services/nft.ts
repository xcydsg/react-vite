import axios from 'axios'
import { 
  NFT, 
  CreateNFTRequest, 
  SellNFTRequest, 
  BuyNFTRequest, 
  Wallet, 
  UploadImageResponse, 
  NFTListResponse, 
  NFTResponse 
} from '@/types/nft'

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

// 创建NFT
export const createNFT = async (nftData: CreateNFTRequest): Promise<NFT> => {
  const response = await api.post<NFTResponse>('/nfts', nftData)
  return response.data.data
}

// 获取NFT列表
export const getNFTs = async (userId: number, page: number = 1, pageSize: number = 8): Promise<{nfts: NFT[], total: number, page: number, pageSize: number}> => {
  const response = await api.get<NFTListResponse>(`/nfts?user_id=${userId}&page=${page}&page_size=${pageSize}`)
  return {
    nfts: response.data.data,
    total: response.data.total || 0,
    page: response.data.page || page,
    pageSize: response.data.page_size || pageSize
  }
}

// 获取单个NFT
export const getNFT = async (id: number): Promise<NFT> => {
  const response = await api.get<NFTResponse>(`/nfts/${id}`)
  return response.data.data
}

// 上传图片
export const uploadImage = async (file: File): Promise<UploadImageResponse> => {
  const formData = new FormData()
  formData.append('image', file)
  
  const response = await api.post<{code: number, message: string, data: UploadImageResponse}>('/nfts/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data.data
}

// 获取用户钱包列表
export const getUserWallets = async (): Promise<Wallet[]> => {
  const response = await api.get<{code: number, message: string, data: Wallet[]}>('/nfts/wallets')
  return response.data.data
}

// 根据钱包地址获取NFT列表
export const getNFTsByWallet = async (walletAddress: string, page: number = 1, pageSize: number = 8): Promise<{nfts: NFT[], total: number, page: number, pageSize: number}> => {
  const response = await api.get<NFTListResponse>(`/nfts?wallet_address=${walletAddress}&page=${page}&page_size=${pageSize}`)
  return {
    nfts: response.data.data,
    total: response.data.total || 0,
    page: response.data.page || page,
    pageSize: response.data.page_size || pageSize
  }
}

// 获取市场中的NFT（出售中的NFT）
export const getMarketplaceNFTs = async (page: number = 1, pageSize: number = 8): Promise<{nfts: NFT[], total: number, page: number, pageSize: number}> => {
  const response = await api.get<NFTListResponse>(`/nfts/marketplace?page=${page}&page_size=${pageSize}`)
  return {
    nfts: response.data.data,
    total: response.data.total || 0,
    page: response.data.page || page,
    pageSize: response.data.page_size || pageSize
  }
}

// 出售NFT
export const sellNFT = async (nftId: number, data: SellNFTRequest): Promise<void> => {
  await api.post(`/nfts/${nftId}/sell`, data)
}

// 取消出售NFT
export const cancelSale = async (nftId: number): Promise<void> => {
  await api.post(`/nfts/${nftId}/cancel-sale`)
}

// 购买NFT
export const buyNFT = async (nftId: number, data: BuyNFTRequest): Promise<void> => {
  await api.post(`/nfts/${nftId}/buy`, data)
}

// 导出所有类型
export type {
  NFT,
  CreateNFTRequest,
  SellNFTRequest,
  BuyNFTRequest,
  Wallet,
  UploadImageResponse,
  NFTListResponse,
  NFTResponse,
}

export default {
  createNFT,
  getNFTs,
  getNFT,
  uploadImage,
  getUserWallets,
  getNFTsByWallet,
  getMarketplaceNFTs,
  sellNFT,
  cancelSale,
  buyNFT,
}
