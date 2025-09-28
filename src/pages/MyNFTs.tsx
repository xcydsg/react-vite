import React, { useState, useEffect } from 'react'
import {
  Typography,
  Card,
  Button,
  Space,
  message,
  Image,
  Row,
  Col,
  Spin,
  Tag,
  Modal,
  Empty,
  Select,
  Form,
  InputNumber,
  Popconfirm,
  Pagination,
} from 'antd'
import { EyeOutlined, ReloadOutlined, WalletOutlined, ShopOutlined, StopOutlined } from '@ant-design/icons'
import nftService, { NFT } from '../services/nft'
import { walletService } from '../services/wallet'
import { useAuth } from '../hooks/useAuth'
import { Wallet as NFTWallet } from '../services/nft'

const { Title, Text } = Typography

const MyNFTs: React.FC = () => {
  const [nfts, setNfts] = useState<NFT[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedNFT, setSelectedNFT] = useState<NFT | null>(null)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [wallets, setWallets] = useState<NFTWallet[]>([])
  const [selectedWallet, setSelectedWallet] = useState<string>('')
  const [sellModalVisible, setSellModalVisible] = useState(false)
  const [selectedNFTForSale, setSelectedNFTForSale] = useState<NFT | null>(null)
  const [form] = Form.useForm()
  const [sellForm] = Form.useForm()
  const { user } = useAuth()
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 8,
    total: 0,
  })

  // 加载钱包列表
  const loadWallets = async () => {
    if (!user?.id) return
    
    try {
      const walletList = await nftService.getUserWallets()
      setWallets(walletList || [])
    } catch (error) {
      console.error('加载钱包列表失败:', error)
      message.error('加载钱包列表失败')
      setWallets([])
    }
  }

  // 加载NFT数据
  const loadNFTs = async (walletAddress?: string, page: number = 1, pageSize: number = 8) => {
    if (!user?.id) return
    
    try {
      setLoading(true)
      let result: {nfts: NFT[], total: number, page: number, pageSize: number}
      if (walletAddress) {
        result = await nftService.getNFTsByWallet(walletAddress, page, pageSize)
      } else {
        result = await nftService.getNFTs(user.id, page, pageSize)
      }
      setNfts(result.nfts || [])
      setPagination({
        current: result.page,
        pageSize: result.pageSize,
        total: result.total,
      })
    } catch (error) {
      console.error('加载NFT列表失败:', error)
      message.error('加载NFT列表失败')
      setNfts([])
    } finally {
      setLoading(false)
    }
  }

  // 组件挂载时加载数据
  useEffect(() => {
    loadWallets()
    loadNFTs()
  }, [user?.id])

  // 查看NFT详情
  const handleViewNFT = (nft: NFT) => {
    setSelectedNFT(nft)
    setDetailModalVisible(true)
  }

  // 关闭详情模态框
  const handleCloseDetail = () => {
    setDetailModalVisible(false)
    setSelectedNFT(null)
  }

  // 刷新NFT列表
  const handleRefresh = () => {
    if (selectedWallet) {
      loadNFTs(selectedWallet, pagination.current, pagination.pageSize)
    } else {
      loadNFTs(undefined, pagination.current, pagination.pageSize)
    }
  }

  // 处理钱包选择
  const handleWalletChange = (value: string) => {
    setSelectedWallet(value)
    setPagination(prev => ({ ...prev, current: 1 })) // 重置到第一页
    if (value) {
      loadNFTs(value, 1, pagination.pageSize)
    } else {
      loadNFTs(undefined, 1, pagination.pageSize)
    }
  }

  // 处理分页变化
  const handlePageChange = (page: number, pageSize?: number) => {
    if (selectedWallet) {
      loadNFTs(selectedWallet, page, pageSize || pagination.pageSize)
    } else {
      loadNFTs(undefined, page, pageSize || pagination.pageSize)
    }
  }

  // 打开出售模态框
  const handleSellNFT = (nft: NFT) => {
    setSelectedNFTForSale(nft)
    setSellModalVisible(true)
    sellForm.resetFields()
  }

  // 关闭出售模态框
  const handleCloseSell = () => {
    setSellModalVisible(false)
    setSelectedNFTForSale(null)
    sellForm.resetFields()
  }

  // 出售NFT
  const handleSell = async (values: { price: number; price_unit: string }) => {
    if (!selectedNFTForSale) return

    try {
      await nftService.sellNFT(selectedNFTForSale.id, values)
      message.success('NFT已上架出售')
      setSellModalVisible(false)
      setSelectedNFTForSale(null)
      sellForm.resetFields()
      loadNFTs(selectedWallet || undefined) // 重新加载NFT列表
    } catch (error: any) {
      console.error('出售NFT失败:', error)
      message.error('出售NFT失败: ' + (error.response?.data?.message || error.message))
    }
  }

  // 取消出售NFT
  const handleCancelSale = async (nft: NFT) => {
    try {
      await nftService.cancelSale(nft.id)
      message.success('NFT已下架')
      loadNFTs(selectedWallet || undefined) // 重新加载NFT列表
    } catch (error: any) {
      console.error('取消出售失败:', error)
      message.error('取消出售失败: ' + (error.response?.data?.message || error.message))
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <Title level={2}>我的NFT</Title>
            <Text type="secondary">
              查看和管理您拥有的所有NFT资产
            </Text>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={handleRefresh}
            loading={loading}
          >
            刷新
          </Button>
        </div>
        
        <Card size="small" style={{ marginBottom: 16 }}>
          <Form form={form} layout="inline">
            <Form.Item label="选择钱包账户" style={{ marginBottom: 0 }}>
              <Select
                placeholder="选择钱包查看NFT"
                style={{ width: 300 }}
                value={selectedWallet}
                onChange={handleWalletChange}
                allowClear
                suffixIcon={<WalletOutlined />}
              >
                <Select.Option value="">全部钱包</Select.Option>
                {wallets.map((wallet) => (
                  <Select.Option key={wallet.id} value={wallet.address}>
                    <Space>
                      <Text code>{wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}</Text>
                      <Tag color="blue">{walletService.formatHQCoinBalance(wallet.hqcoin_balance)} HQCoin</Tag>
                    </Space>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Form>
        </Card>
      </div>

      <Spin spinning={loading}>
        {nfts && nfts.length > 0 ? (
          <Row gutter={[16, 16]}>
            {nfts.map((nft) => (
              <Col xs={24} sm={12} md={8} lg={6} key={nft.id}>
                <Card
                  hoverable
                  cover={
                    <Image
                      src={nft.image_url}
                      alt={nft.name}
                      style={{ height: 200, objectFit: 'cover' }}
                      fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0rHgQZua8k8hIeLmkn5SqAPdO9gpwkU4jD7SvSGS0MTCwMwgwZeFQJxbiFJYHMuYxAB4e5gYkBpMkM4xE0Y2k4yQk0DP8a8EsVgZFLEkkoY2M/f375os2gsSaS8kAbtOv9/iPzZ/rRz3Dgr/D//+9Y//w7iIGBfRYcE6AGgGgCNgGBrQJjL4gAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
                    />
                  }
                  actions={[
                    <Button
                      type="link"
                      icon={<EyeOutlined />}
                      onClick={() => handleViewNFT(nft)}
                    >
                      查看详情
                    </Button>,
                    nft.is_for_sale ? (
                      <Popconfirm
                        title="确定要下架此NFT吗？"
                        description="下架后其他用户将无法购买此NFT"
                        onConfirm={() => handleCancelSale(nft)}
                        okText="确定"
                        cancelText="取消"
                      >
                        <Button
                          type="link"
                          danger
                          icon={<StopOutlined />}
                        >
                          下架
                        </Button>
                      </Popconfirm>
                    ) : (
                      <Button
                        type="link"
                        icon={<ShopOutlined />}
                        onClick={() => handleSellNFT(nft)}
                      >
                        出售
                      </Button>
                    ),
                  ]}
                >
                  <Card.Meta
                    title={nft.name}
                    description={
                      <div>
                        <Text type="secondary">Token ID: {nft.token_id}</Text>
                        <br />
                        {nft.is_for_sale ? (
                          <>
                            <Tag color="green">出售中</Tag>
                            <Tag color="blue">{nft.price} {nft.price_unit}</Tag>
                          </>
                        ) : (
                          <Tag color="default">未出售</Tag>
                        )}
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        ) : (
          <Empty
            description="您还没有任何NFT"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >

          </Empty>
        )}
      </Spin>

      {/* 分页组件 */}
      {nfts.length > 0 && (
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onChange={handlePageChange}
            showSizeChanger
            showQuickJumper
            showTotal={(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`}
            pageSizeOptions={['8', '16', '24', '32']}
          />
        </div>
      )}

      {/* NFT详情模态框 */}
      <Modal
        title="NFT详情"
        open={detailModalVisible}
        onCancel={handleCloseDetail}
        footer={null}
        width={600}
      >
        {selectedNFT && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Image
                src={selectedNFT.image_url}
                alt={selectedNFT.name}
                style={{ maxWidth: '100%', maxHeight: 300 }}
                fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0rHgQZua8k8hIeLmkn5SqAPdO9gpwkU4jD7SvSGS0MTCwMwgwZeFQJxbiFJYHMuYxAB4e5gYkBpMkM4xE0Y2k4yQk0DP8a8EsVgZFLEkkoY2M/f375os2gsSaS8kAbtOv9/iPzZ/rRz3Dgr/D//+9Y//w7iIGBfRYcE6AGgGgCNgGBrQJjL4gAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
              />
            </div>
            
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text strong>NFT名称：</Text>
                <br />
                <Text>{selectedNFT.name}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Token ID：</Text>
                <br />
                <Text code>{selectedNFT.token_id}</Text>
              </Col>
              <Col span={12}>
                <Text strong>合约地址：</Text>
                <br />
                <Text code style={{ fontSize: 12 }}>
                  {selectedNFT.contract_address}
                </Text>
              </Col>
              <Col span={12}>
                <Text strong>所有者ID：</Text>
                <br />
                <Text>{selectedNFT.owner_id}</Text>
              </Col>
              <Col span={24}>
                <Text strong>描述：</Text>
                <br />
                <Text>{selectedNFT.description || '暂无描述'}</Text>
              </Col>
              <Col span={12}>
                <Text strong>交易哈希：</Text>
                <br />
                <Text code style={{ fontSize: 12 }}>
                  {selectedNFT.tx_hash || '暂无'}
                </Text>
              </Col>
              <Col span={12}>
                <Text strong>区块号：</Text>
                <br />
                <Text>{selectedNFT.block_number || '暂无'}</Text>
              </Col>
              <Col span={12}>
                <Text strong>创建时间：</Text>
                <br />
                <Text>{new Date(selectedNFT.created_at).toLocaleString()}</Text>
              </Col>
              <Col span={12}>
                <Text strong>更新时间：</Text>
                <br />
                <Text>{new Date(selectedNFT.updated_at).toLocaleString()}</Text>
              </Col>
            </Row>
          </div>
        )}
      </Modal>

      {/* 出售NFT模态框 */}
      <Modal
        title="出售NFT"
        open={sellModalVisible}
        onCancel={handleCloseSell}
        footer={null}
        width={500}
      >
        {selectedNFTForSale && (
          <div>
            <div style={{ marginBottom: 24, textAlign: 'center' }}>
              <Image
                src={selectedNFTForSale.image_url}
                alt={selectedNFTForSale.name}
                style={{ width: 200, height: 200, objectFit: 'cover' }}
                fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0rHgQZua8k8hIeLmkn5SqAPdO9gpwkU4jD7SvSGS0MTCwMwgwZeFQJxbiFJYHMuYxAB4e5gYkBpMkM4xE0Y2k4yQk0DP8a8EsVgZFLEkkoY2M/f375os2gsSaS8kAbtOv9/iPzZ/rRz3Dgr/D//+9Y//w7iIGBfRYcE6AGgGgCNgGBrQJjL4gAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
              />
              <div style={{ marginTop: 16 }}>
                <Title level={4}>{selectedNFTForSale.name}</Title>
                <Text type="secondary">Token ID: {selectedNFTForSale.token_id}</Text>
              </div>
            </div>

            <Form
              form={sellForm}
              layout="vertical"
              onFinish={handleSell}
            >
              <Form.Item
                name="price"
                label="出售价格"
                rules={[
                  { required: true, message: '请输入出售价格' },
                  { type: 'number', min: 0.001, message: '价格必须大于0.001' }
                ]}
              >
                <InputNumber
                  placeholder="请输入价格"
                  style={{ width: '100%' }}
                  min={0.001}
                  step={0.001}
                  precision={6}
                />
              </Form.Item>

              <Form.Item
                name="price_unit"
                label="价格单位"
                rules={[{ required: true, message: '请选择价格单位' }]}
                initialValue="HQCoin"
              >
                <Select>
                  <Select.Option value="HQCoin">HQCoin</Select.Option>
                  <Select.Option value="ETH">ETH</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item>
                <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                  <Button onClick={handleCloseSell}>
                    取消
                  </Button>
                  <Button type="primary" htmlType="submit" icon={<ShopOutlined />}>
                    上架出售
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default MyNFTs
