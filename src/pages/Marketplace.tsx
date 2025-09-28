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
  Form,
  Select,
  Pagination,
} from 'antd'
import { EyeOutlined, ReloadOutlined, ShoppingCartOutlined, WalletOutlined } from '@ant-design/icons'
import nftService, { NFT } from '../services/nft'
import { walletService } from '../services/wallet'
import { useAuth } from '../hooks/useAuth'
import { Wallet as NFTWallet } from '../services/nft'

const { Title, Text } = Typography

const Marketplace: React.FC = () => {
  const [nfts, setNfts] = useState<NFT[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedNFT, setSelectedNFT] = useState<NFT | null>(null)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [buyModalVisible, setBuyModalVisible] = useState(false)
  const [wallets, setWallets] = useState<NFTWallet[]>([])
  const [form] = Form.useForm()
  const { user } = useAuth()
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 8,
    total: 0,
  })

  // 加载市场NFT数据
  const loadMarketplaceNFTs = async (page: number = 1, pageSize: number = 8) => {
    try {
      setLoading(true)
      const result = await nftService.getMarketplaceNFTs(page, pageSize)
      setNfts(result.nfts || [])
      setPagination({
        current: result.page,
        pageSize: result.pageSize,
        total: result.total,
      })
    } catch (error) {
      console.error('加载市场NFT列表失败:', error)
      message.error('加载市场NFT列表失败')
      setNfts([])
    } finally {
      setLoading(false)
    }
  }

  // 加载用户钱包列表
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

  // 组件挂载时加载数据
  useEffect(() => {
    loadMarketplaceNFTs()
    loadWallets()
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

  // 打开购买模态框
  const handleBuyNFT = (nft: NFT) => {
    setSelectedNFT(nft)
    setBuyModalVisible(true)
    form.resetFields()
  }

  // 关闭购买模态框
  const handleCloseBuy = () => {
    setBuyModalVisible(false)
    setSelectedNFT(null)
    form.resetFields()
  }

  // 购买NFT
  const handleBuy = async (values: { buyer_wallet_id: number }) => {
    if (!selectedNFT) return

    try {
      await nftService.buyNFT(selectedNFT.id, values)
      message.success('NFT购买成功')
      setBuyModalVisible(false)
      setSelectedNFT(null)
      form.resetFields()
      loadMarketplaceNFTs() // 重新加载市场NFT
    } catch (error: any) {
      console.error('购买NFT失败:', error)
      message.error('购买NFT失败: ' + (error.response?.data?.message || error.message))
    }
  }

  // 刷新市场NFT列表
  const handleRefresh = () => {
    loadMarketplaceNFTs(pagination.current, pagination.pageSize)
  }

  // 处理分页变化
  const handlePageChange = (page: number, pageSize?: number) => {
    loadMarketplaceNFTs(page, pageSize || pagination.pageSize)
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={2}>NFT市场</Title>
            <Text type="secondary">
              浏览和购买其他用户出售的NFT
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
                    <Button
                      type="primary"
                      icon={<ShoppingCartOutlined />}
                      onClick={() => handleBuyNFT(nft)}
                    >
                      购买
                    </Button>,
                  ]}
                >
                  <Card.Meta
                    title={nft.name}
                    description={
                      <div>
                        <Text type="secondary">Token ID: {nft.token_id}</Text>
                        <br />
                        <Tag color="green">出售中</Tag>
                        <Tag color="blue">{nft.price} {nft.price_unit}</Tag>
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        ) : (
          <Empty
            description="市场中没有NFT在出售"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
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
                <Text strong>价格：</Text>
                <br />
                <Text style={{ color: '#52c41a', fontSize: 18, fontWeight: 'bold' }}>
                  {selectedNFT.price} {selectedNFT.price_unit}
                </Text>
              </Col>
              <Col span={12}>
                <Text strong>状态：</Text>
                <br />
                <Tag color="green">出售中</Tag>
              </Col>
              <Col span={12}>
                <Text strong>合约地址：</Text>
                <br />
                <Text code style={{ fontSize: 12 }}>
                  {selectedNFT.contract_address}
                </Text>
              </Col>
              <Col span={12}>
                <Text strong>钱包地址：</Text>
                <br />
                <Text code style={{ fontSize: 12 }}>
                  {selectedNFT.wallet_address}
                </Text>
              </Col>
              <Col span={24}>
                <Text strong>描述：</Text>
                <br />
                <Text>{selectedNFT.description || '暂无描述'}</Text>
              </Col>
            </Row>
          </div>
        )}
      </Modal>

      {/* 购买NFT模态框 */}
      <Modal
        title="购买NFT"
        open={buyModalVisible}
        onCancel={handleCloseBuy}
        footer={null}
        width={500}
      >
        {selectedNFT && (
          <div>
            <div style={{ marginBottom: 24, textAlign: 'center' }}>
              <Image
                src={selectedNFT.image_url}
                alt={selectedNFT.name}
                style={{ width: 200, height: 200, objectFit: 'cover' }}
                fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0rHgQZua8k8hIeLmkn5SqAPdO9gpwkU4jD7SvSGS0MTCwMwgwZeFQJxbiFJYHMuYxAB4e5gYkBpMkM4xE0Y2k4yQk0DP8a8EsVgZFLEkkoY2M/f375os2gsSaS8kAbtOv9/iPzZ/rRz3Dgr/D//+9Y//w7iIGBfRYcE6AGgGgCNgGBrQJjL4gAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
              />
              <div style={{ marginTop: 16 }}>
                <Title level={4}>{selectedNFT.name}</Title>
                <Text type="secondary">Token ID: {selectedNFT.token_id}</Text>
                <br />
                <Text style={{ color: '#52c41a', fontSize: 24, fontWeight: 'bold' }}>
                  {selectedNFT.price} {selectedNFT.price_unit}
                </Text>
              </div>
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleBuy}
            >
              <Form.Item
                name="buyer_wallet_id"
                label="选择购买钱包"
                rules={[{ required: true, message: '请选择购买钱包' }]}
              >
                <Select
                  placeholder="选择钱包"
                  suffixIcon={<WalletOutlined />}
                >
                  {wallets.map((wallet) => (
                    <Select.Option key={wallet.id} value={wallet.id}>
                      <Space>
                        <Text code>{wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}</Text>
                        <Tag color="blue">{walletService.formatHQCoinBalance(wallet.hqcoin_balance)} HQCoin</Tag>
                      </Space>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item>
                <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                  <Button onClick={handleCloseBuy}>
                    取消
                  </Button>
                  <Button type="primary" htmlType="submit" icon={<ShoppingCartOutlined />}>
                    确认购买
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

export default Marketplace
