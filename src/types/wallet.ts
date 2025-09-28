// 钱包相关类型定义

export interface Wallet {
  id: number;
  address: string;
  public_key: string;
  owner_id: number;
  balance: string;
  hqcoin_balance: string;
  created_at: string;
  updated_at: string;
}

export interface CreateWalletRequest {
  owner_id: number;
}

export interface TransferRequest {
  from_wallet_id: number;
  to_address: string;
  amount: string;
}

export interface TransferResponse {
  transaction_hash: string;
  from: string;
  to: string;
  amount: string;
  gas_limit: number;
  gas_price: string;
}

export interface UpdateBalanceRequest {
  balance: string;
}

export interface WalletApiResponse<T = any> {
  code: number;
  message: string;
  data?: T;
}

export interface WalletListResponse {
  wallets: Wallet[];
}

export interface WalletDetailResponse {
  wallet: Wallet;
}

export interface TransferResponse {
  transaction_hash: string;
  from: string;
  to: string;
  amount: string;
  gas_limit: number;
  gas_price: string;
}
