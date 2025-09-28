import React, { useState, useEffect } from 'react'
import {
  Typography,
  Card,
  Button,
  Form,
  Input,
  message,
  Upload,
  Image,
  Row,
  Col,
  Spin,
  Select,
} from 'antd'
import { PlusOutlined, UploadOutlined } from '@ant-design/icons'
import nftService, { CreateNFTRequest, Wallet } from '../services/nft'
import { useAuth } from '../hooks/useAuth'

const { Title, Text } = Typography

const MintNFT: React.FC = () => {
  // const [isModalVisible, setIsModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [imageUrl, setImageUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [loadingWallets, setLoadingWallets] = useState(false)
  const [minting, setMinting] = useState(false)
  const { isLoading } = useAuth()

  // 加载用户钱包列表
  const loadWallets = async () => {
    try {
      setLoadingWallets(true)
      const walletList = await nftService.getUserWallets()
      setWallets(walletList || []) // 确保wallets始终是数组
    } catch (error: any) {
      console.error('加载钱包列表失败:', error)
      message.error('加载钱包列表失败')
      setWallets([]) // 出错时设置为空数组
    } finally {
      setLoadingWallets(false)
    }
  }

  // 组件挂载时加载钱包列表
  useEffect(() => {
    loadWallets()
  }, [])

  // 处理图片上传
  const handleUpload = async (file: File) => {
    try {
      setUploading(true)
      const response = await nftService.uploadImage(file)
      setImageUrl(response.image_url)
      form.setFieldsValue({ image_url: response.image_url })
      message.success('图片上传成功')
    } catch (error) {
      console.error('上传图片失败:', error)
      message.error('上传图片失败')
    } finally {
      setUploading(false)
    }
  }

  // 处理铸造NFT
  const handleCreateNFT = async () => {
    try {
      setMinting(true)
      const values = await form.validateFields()
      if (!imageUrl) {
        message.error('请先上传图片')
        return
      }

      if (!values.wallet_id) {
        message.error('请选择钱包')
        return
      }

      const nftData: CreateNFTRequest = {
        wallet_id: values.wallet_id,
        to_address: values.to_address,
        name: values.name,
        image_url: imageUrl,
        description: values.description || '',
      }

      await nftService.createNFT(nftData)
      message.success('NFT铸造成功')
      // setIsModalVisible(false)
      form.resetFields()
      setImageUrl('')
    } catch (error) {
      console.error('铸造NFT失败:', error)
      message.error('铸造NFT失败')
    } finally {
      setMinting(false)
    }
  }

  // 处理模态框取消
  // const handleModalCancel = () => {
  //   setIsModalVisible(false)
  //   form.resetFields()
  //   setImageUrl('')
  // }

  // 如果正在加载用户信息，显示加载状态
  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>加载中...</div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>铸造NFT</Title>
        <Text type="secondary">
          上传图片并填写信息来铸造您的专属NFT
        </Text>
      </div>

      <Card>
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={12}>
            <div style={{ textAlign: 'center' }}>
              <Title level={4}>上传NFT图片</Title>
              <div style={{ marginBottom: 16 }}>
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt="NFT Preview"
                    style={{ maxWidth: '100%', maxHeight: 300 }}
                    fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0rHgQZua8k8hIeLmkn5SqAPdO9gpwkU4jD7SvSGS0MTCwMwgwZeFQJxbiFJYHMuYxAB4e5gYkBpMkM4xE0Y2k4yQk0DP8a8EsVgZFLEkkoY2M/f375os2gsSaS8kAbtOv9/iPzZ/rRz3Dgr/D//+9Y//w7iIGBfRYcE6AGgGgCNgGBrQJjL4gAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: 200,
                      border: '2px dashed #d9d9d9',
                      borderRadius: 6,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#fafafa',
                    }}
                  >
                    <UploadOutlined style={{ fontSize: 48, color: '#999' }} />
                    <Text type="secondary" style={{ marginTop: 8 }}>
                      点击上传图片
                    </Text>
                  </div>
                )}
              </div>
              <Upload
                customRequest={({ file }) => handleUpload(file as File)}
                showUploadList={false}
                beforeUpload={(file) => {
                  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
                  if (!isJpgOrPng) {
                    message.error('只能上传 JPG/PNG 文件!')
                  }
                  const isLt2M = file.size / 1024 / 1024 < 2
                  if (!isLt2M) {
                    message.error('图片大小不能超过 2MB!')
                  }
                  return isJpgOrPng && isLt2M
                }}
              >
                <Button
                  type="primary"
                  icon={<UploadOutlined />}
                  loading={uploading}
                  disabled={uploading}
                >
                  {uploading ? '上传中...' : '选择图片'}
                </Button>
              </Upload>
            </div>
          </Col>
          
          <Col xs={24} lg={12}>
            <div>
              <Title level={4}>NFT信息</Title>
              <Form
                form={form}
                layout="vertical"
                initialValues={{
                  to_address: '',
                  name: '',
                  description: '',
                }}
              >
                <Form.Item
                  name="wallet_id"
                  label="选择钱包"
                  rules={[{ required: true, message: '请选择用于铸造的钱包' }]}
                >
                  <Select
                    placeholder="请选择钱包"
                    loading={loadingWallets}
                    showSearch
                    optionFilterProp="children"
                    filterOption={(input, option) =>
                      (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {wallets && wallets.length > 0 ? wallets.map((wallet) => (
                      <Select.Option key={wallet.id} value={wallet.id}>
                        {wallet.address} (余额: {wallet.balance} ETH)
                      </Select.Option>
                    )) : (
                      <Select.Option disabled value="">
                        暂无钱包
                      </Select.Option>
                    )}
                  </Select>
                </Form.Item>

                <Form.Item
                  name="to_address"
                  label="接收地址"
                  rules={[{ required: true, message: '请输入接收NFT的地址' }]}
                >
                  <Input placeholder="请输入接收NFT的以太坊地址" />
                </Form.Item>

                <Form.Item
                  name="name"
                  label="NFT名称"
                  rules={[{ required: true, message: '请输入NFT名称' }]}
                >
                  <Input placeholder="请输入NFT名称" />
                </Form.Item>

                <Form.Item
                  name="description"
                  label="NFT描述"
                >
                  <Input.TextArea
                    placeholder="请输入NFT描述（可选）"
                    rows={4}
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<PlusOutlined />}
                    onClick={handleCreateNFT}
                    disabled={!imageUrl || minting}
                    loading={minting}
                    style={{ width: '100%' }}
                  >
                    {minting ? '铸造中...' : '铸造NFT'}
                  </Button>
                </Form.Item>
              </Form>
            </div>
          </Col>
        </Row>
      </Card>

      {/* 铸造说明 */}
      <Card style={{ marginTop: 24 }}>
        <Title level={4}>铸造说明</Title>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>📸</div>
              <Text strong>上传图片</Text>
              <br />
              <Text type="secondary">支持JPG/PNG格式，最大2MB</Text>
            </div>
          </Col>
          <Col xs={24} md={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>✏️</div>
              <Text strong>填写信息</Text>
              <br />
              <Text type="secondary">输入NFT名称和描述</Text>
            </div>
          </Col>
          <Col xs={24} md={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>🎨</div>
              <Text strong>铸造NFT</Text>
              <br />
              <Text type="secondary">一键铸造您的专属NFT</Text>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  )
}

export default MintNFT
