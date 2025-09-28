export interface NFT {
  id: number
  token_id: number
  contract_address: string
  owner_id: number
  wallet_address: string
  is_for_sale: boolean
  price: number | null
  price_unit: string
  name: string
  image_url: string
  metadata_url: string
  description: string
  tx_hash: string
  block_number: number
  created_at: string
  updated_at: string
}

export interface CreateNFTRequest {
  wallet_id: number
  to_address: string
  name: string
  image_url: string
  description?: string
}

export interface SellNFTRequest {
  price: number
  price_unit: string
}

export interface BuyNFTRequest {
  buyer_wallet_id: number
}

export interface Wallet {
  id: number
  address: string
  balance: string
  hqcoin_balance: string
}

export interface NFTListResponse {
  code: number
  message: string
  data: NFT[]
  total?: number
  page?: number
  page_size?: number
}

export interface NFTResponse {
  code: number
  message: string
  data: NFT
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface NFTStats {
  total_nfts: number
  for_sale_count: number
  not_for_sale_count: number
  total_value: number
  average_price: number
}

export interface UploadImageResponse {
  image_url: string
  filename: string
}
