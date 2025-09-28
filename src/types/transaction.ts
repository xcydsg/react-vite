// 交易相关类型定义
import { NFT } from './nft';
import { User } from './auth';

export interface Transaction {
  id: number;
  nft_id: number;
  nft: NFT;
  buyer_id: number;
  buyer: User;
  seller_id: number;
  seller: User;
  price: number;
  price_unit: string;
  hqcoin_tx_hash: string;
  nft_tx_hash: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface TransactionStats {
  total_transactions: number;
  total_volume: number;
  completed_count: number;
  pending_count: number;
  failed_count: number;
}

export interface TransactionListResponse {
  transactions: Transaction[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
  };
}

export interface TransactionApiResponse<T = any> {
  code: number;
  message: string;
  data?: T;
}
