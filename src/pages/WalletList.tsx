import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Table, 
  Space, 
  Modal, 
  Form, 
  Input, 
  message, 
  Popconfirm,
  Tag,
  Tooltip,
  Typography
} from 'antd';
import { 
  PlusOutlined, 
  WalletOutlined, 
  CopyOutlined, 
  SendOutlined,
  DeleteOutlined
} from '@ant-design/icons';
import { walletService } from '@/services/wallet';
import { Wallet, CreateWalletRequest } from '@/types/wallet';
import { useAuth } from '@/hooks/useAuth';
import TransferModal from '@/components/Wallet/TransferModal';

const { Title, Text } = Typography;

const WalletList: React.FC = () => {
  const { user } = useAuth();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [transferModalVisible, setTransferModalVisible] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);
  const [form] = Form.useForm();

  // 获取钱包列表
  const fetchWallets = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const response = await walletService.getWallets(user.id);
      if (response.code === 200) {
        setWallets(response.data || []);
      } else {
        message.error(response.message || '获取钱包列表失败');
      }
    } catch (error: any) {
      message.error('获取钱包列表失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, [user?.id]);

  // 创建钱包
  const handleCreateWallet = async (values: CreateWalletRequest) => {
    try {
      const response = await walletService.createWallet(values);
      if (response.code === 201) {
        message.success('钱包创建成功');
        setCreateModalVisible(false);
        form.resetFields();
        fetchWallets();
      } else {
        message.error(response.message || '创建钱包失败');
      }
    } catch (error: any) {
      message.error('创建钱包失败: ' + (error.response?.data?.message || error.message));
    }
  };

  // 删除钱包
  const handleDeleteWallet = async (walletId: number) => {
    try {
      const response = await walletService.deleteWallet(walletId);
      if (response.code === 200) {
        message.success('钱包删除成功');
        fetchWallets();
      } else {
        message.error(response.message || '删除钱包失败');
      }
    } catch (error: any) {
      message.error('删除钱包失败: ' + (error.response?.data?.message || error.message));
    }
  };

  // 复制地址
  const handleCopyAddress = async (address: string) => {
    const success = await walletService.copyToClipboard(address);
    if (success) {
      message.success('地址已复制到剪贴板');
    } else {
      message.error('复制失败');
    }
  };

  // 打开转账模态框
  const handleTransfer = (wallet: Wallet) => {
    setSelectedWallet(wallet);
    setTransferModalVisible(true);
  };

  const columns = [
    {
      title: '钱包地址',
      dataIndex: 'address',
      key: 'address',
      render: (address: string) => (
        <Space>
          <Text code>{walletService.truncateAddress(address)}</Text>
          <Tooltip title="复制地址">
            <Button 
              type="text" 
              size="small" 
              icon={<CopyOutlined />}
              onClick={() => handleCopyAddress(address)}
            />
          </Tooltip>
        </Space>
      ),
    },
    {
      title: '余额 (ETH)',
      dataIndex: 'balance',
      key: 'balance',
      render: (balance: string) => (
        <Tag color="green">{walletService.formatBalance(balance)} ETH</Tag>
      ),
    },
    {
      title: 'HQCoin余额',
      dataIndex: 'hqcoin_balance',
      key: 'hqcoin_balance',
      render: (hqcoinBalance: string) => (
        <Tag color="blue">{walletService.formatHQCoinBalance(hqcoinBalance)} HQCoin</Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: Wallet) => (
        <Space>
          <Tooltip title="转账">
            <Button 
              type="primary" 
              size="small" 
              icon={<SendOutlined />}
              onClick={() => handleTransfer(record)}
            />
          </Tooltip>
          <Popconfirm
            title="确定要删除这个钱包吗？"
            description="删除后无法恢复，请谨慎操作。"
            onConfirm={() => handleDeleteWallet(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除钱包">
              <Button 
                type="text" 
                size="small" 
                danger 
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>
              <WalletOutlined /> 我的钱包
            </Title>
            <Text type="secondary">管理您的以太坊钱包</Text>
          </div>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setCreateModalVisible(true)}
          >
            创建钱包
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={wallets}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 个钱包`,
          }}
        />
      </Card>

      {/* 创建钱包模态框 */}
      <Modal
        title="创建新钱包"
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateWallet}
        >
          <Form.Item
            name="owner_id"
            label="所有者ID"
            initialValue={user?.id}
            rules={[{ required: true, message: '请输入所有者ID' }]}
          >
            <Input disabled />
          </Form.Item>
          
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setCreateModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                创建钱包
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 转账模态框 */}
      {selectedWallet && (
        <TransferModal
          visible={transferModalVisible}
          wallet={selectedWallet}
          onCancel={() => {
            setTransferModalVisible(false);
            setSelectedWallet(null);
          }}
          onSuccess={() => {
            setTransferModalVisible(false);
            setSelectedWallet(null);
            fetchWallets();
          }}
        />
      )}
    </div>
  );
};

export default WalletList;
