import React, { useState, useEffect } from 'react';
import { Table, Tag, Space, Button, Pagination, message, Image, Typography, Modal } from 'antd';
import { ReloadOutlined, BarChartOutlined, EyeOutlined, CopyOutlined } from '@ant-design/icons';
import { transactionService } from '@/services/transaction';
import { Transaction, TransactionStats } from '@/types/transaction';

const { Title, Text } = Typography;

const AllTransactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<TransactionStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [hashModalVisible, setHashModalVisible] = useState(false);
  const [selectedHashes, setSelectedHashes] = useState<{hqcoin?: string, nft?: string}>({});

  const fetchTransactions = async (page: number = 1, pageSize: number = 10) => {
    setLoading(true);
    try {
      const response = await transactionService.getAllTransactions(page, pageSize);
      if (response.code === 200 && response.data) {
        setTransactions(response.data.transactions);
        setPagination({
          current: response.data.pagination.page,
          pageSize: response.data.pagination.page_size,
          total: response.data.pagination.total,
        });
      } else {
        message.error(response.message || '获取交易记录失败');
      }
    } catch (error: any) {
      message.error('获取交易记录失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const response = await transactionService.getTransactionStats();
      if (response.code === 200 && response.data) {
        setStats(response.data);
      } else {
        message.error(response.message || '获取统计信息失败');
      }
    } catch (error: any) {
      message.error('获取统计信息失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchStats();
  }, []);

  const handleTableChange = (page: number, pageSize?: number) => {
    fetchTransactions(page, pageSize || pagination.pageSize);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'processing';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      message.success('已复制到剪贴板');
    }).catch(() => {
      message.error('复制失败');
    });
  };

  const showHashModal = (hqcoinHash?: string, nftHash?: string) => {
    setSelectedHashes({
      hqcoin: hqcoinHash,
      nft: nftHash
    });
    setHashModalVisible(true);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return '已完成';
      case 'pending':
        return '处理中';
      case 'failed':
        return '失败';
      default:
        return status;
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'NFT',
      dataIndex: 'nft',
      key: 'nft',
      render: (nft: any) => (
        <Space>
          <Image
            width={50}
            height={50}
            src={nft.image_url}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
            style={{ borderRadius: 4 }}
          />
          <div>
            <div style={{ fontWeight: 'bold' }}>{nft.name}</div>
            <Text type="secondary">Token ID: {nft.token_id}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price: number, record: Transaction) => (
        <Text strong>{price} {record.price_unit}</Text>
      ),
    },
    {
      title: '买家',
      dataIndex: 'buyer',
      key: 'buyer',
      render: (buyer: any) => (
        <div>
          <div>{buyer.username}</div>
          <Text type="secondary">ID: {buyer.id}</Text>
        </div>
      ),
    },
    {
      title: '卖家',
      dataIndex: 'seller',
      key: 'seller',
      render: (seller: any) => (
        <div>
          <div>{seller.username}</div>
          <Text type="secondary">ID: {seller.id}</Text>
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: '交易哈希',
      key: 'tx_hash',
      render: (record: Transaction) => (
        <div>
          {record.hqcoin_tx_hash && (
            <div style={{ marginBottom: 4 }}>
              <Space>
                <Text code style={{ fontSize: '12px' }}>
                  HQCoin: {record.hqcoin_tx_hash.slice(0, 10)}...
                </Text>
                <Button
                  type="text"
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => showHashModal(record.hqcoin_tx_hash, record.nft_tx_hash)}
                  title="查看完整哈希"
                />
              </Space>
            </div>
          )}
          {record.nft_tx_hash && (
            <div>
              <Space>
                <Text code style={{ fontSize: '12px' }}>
                  NFT: {record.nft_tx_hash.slice(0, 10)}...
                </Text>
                <Button
                  type="text"
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => showHashModal(record.hqcoin_tx_hash, record.nft_tx_hash)}
                  title="查看完整哈希"
                />
              </Space>
            </div>
          )}
        </div>
      ),
    },
    {
      title: '时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => new Date(date).toLocaleString(),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={2} className="page-title">所有交易记录</Title>
            <Text className="page-description">管理系统中的所有交易记录</Text>
          </div>
          <Space>
            <Button 
              icon={<BarChartOutlined />} 
              onClick={fetchStats}
              loading={statsLoading}
            >
              刷新统计
            </Button>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={() => fetchTransactions(pagination.current, pagination.pageSize)}
              loading={loading}
            >
              刷新列表
            </Button>
          </Space>
        </div>
      </div>

      {/* 统计信息 */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-title">总交易数</div>
          <div className="stat-value">{stats?.total_transactions || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">总交易量</div>
          <div className="stat-value">{stats?.total_volume || 0} HQCoin</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">已完成</div>
          <div className="stat-value" style={{ color: '#3f8600' }}>{stats?.completed_count || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">处理中</div>
          <div className="stat-value" style={{ color: '#1890ff' }}>{stats?.pending_count || 0}</div>
        </div>
      </div>

      <div className="card-container">
        <Table
          columns={columns}
          dataSource={transactions}
          rowKey="id"
          loading={loading}
          pagination={false}
        />

        <div style={{ marginTop: '16px', textAlign: 'right' }}>
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onChange={handleTableChange}
            showSizeChanger
            showQuickJumper
            showTotal={(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`}
          />
        </div>
      </div>

      {/* 交易哈希详情模态框 */}
      <Modal
        title="交易哈希详情"
        open={hashModalVisible}
        onCancel={() => setHashModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setHashModalVisible(false)}>
            关闭
          </Button>
        ]}
        width={600}
      >
        <div style={{ marginBottom: 16 }}>
          {selectedHashes.hqcoin && (
            <div style={{ marginBottom: 16 }}>
              <Text strong>HQCoin 交易哈希：</Text>
              <div style={{ marginTop: 8 }}>
                <Text code style={{ fontSize: '12px', wordBreak: 'break-all', display: 'block' }}>
                  {selectedHashes.hqcoin}
                </Text>
                <Button
                  type="text"
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => copyToClipboard(selectedHashes.hqcoin!)}
                  style={{ marginTop: 8 }}
                >
                  复制
                </Button>
              </div>
            </div>
          )}
          
          {selectedHashes.nft && (
            <div>
              <Text strong>NFT 交易哈希：</Text>
              <div style={{ marginTop: 8 }}>
                <Text code style={{ fontSize: '12px', wordBreak: 'break-all', display: 'block' }}>
                  {selectedHashes.nft}
                </Text>
                <Button
                  type="text"
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => copyToClipboard(selectedHashes.nft!)}
                  style={{ marginTop: 8 }}
                >
                  复制
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default AllTransactions;
