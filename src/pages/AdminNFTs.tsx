import React, { useState, useEffect } from 'react';
import { Table, Tag, Space, Button, Pagination, message, Image, Typography, Input } from 'antd';
import { ReloadOutlined, BarChartOutlined, UserOutlined } from '@ant-design/icons';
import { adminNftService } from '@/services/adminNft';
import { NFT, NFTStats } from '@/types/nft';

const { Title, Text } = Typography;
const { Search } = Input;

const AdminNFTs: React.FC = () => {
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [stats, setStats] = useState<NFTStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const fetchNFTs = async (page: number = 1, pageSize: number = 10) => {
    setLoading(true);
    try {
      const response = await adminNftService.getAllNFTs(page, pageSize);
      if (response.code === 200) {
        setNfts(response.data.nfts);
        setPagination({
          current: response.data.pagination.page,
          pageSize: response.data.pagination.page_size,
          total: response.data.pagination.total,
        });
      } else {
        message.error(response.message || '获取NFT列表失败');
      }
    } catch (error: any) {
      message.error('获取NFT列表失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const response = await adminNftService.getNFTStats();
      if (response.code === 200) {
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
    fetchNFTs();
    fetchStats();
  }, []);

  const handleTableChange = (page: number, pageSize?: number) => {
    fetchNFTs(page, pageSize || pagination.pageSize);
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    // 这里可以实现搜索功能，暂时只是本地过滤
  };

  const filteredNFTs = nfts.filter(nft => 
    nft.name.toLowerCase().includes(searchText.toLowerCase()) ||
    nft.description.toLowerCase().includes(searchText.toLowerCase()) ||
    (nft.owner_id && nft.owner_id.toString().includes(searchText))
  );

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'NFT',
      dataIndex: 'name',
      key: 'nft',
      render: (name: string, record: NFT) => (
        <Space>
          <Image
            width={60}
            height={60}
            src={record.image_url}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
            style={{ borderRadius: 8 }}
          />
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{name}</div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              Token ID: {record.token_id}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: '所有者',
      key: 'owner',
      render: (record: NFT) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
            <UserOutlined style={{ marginRight: 4, color: '#1890ff' }} />
            <Text strong>用户ID: {record.owner_id || '未分配'}</Text>
          </div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            钱包: {record.wallet_address ? `${record.wallet_address.slice(0, 6)}...${record.wallet_address.slice(-4)}` : '无'}
          </Text>
        </div>
      ),
    },
    {
      title: '价格信息',
      key: 'price',
      render: (record: NFT) => (
        <div>
          {record.is_for_sale ? (
            <div>
              <Text strong style={{ color: '#52c41a' }}>
                {record.price} {record.price_unit}
              </Text>
              <div>
                <Tag color="green">在售</Tag>
              </div>
            </div>
          ) : (
            <div>
              <Text type="secondary">未设置价格</Text>
              <div>
                <Tag color="default">不在售</Tag>
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (description: string) => (
        <Text ellipsis={{ tooltip: description }} style={{ maxWidth: 200 }}>
          {description}
        </Text>
      ),
    },
    {
      title: '合约信息',
      key: 'contract',
      render: (record: NFT) => (
        <div>
          <div>
            <Text code style={{ fontSize: '12px' }}>
              {record.contract_address ? `${record.contract_address.slice(0, 6)}...${record.contract_address.slice(-4)}` : '无'}
            </Text>
          </div>
          {record.tx_hash && (
            <div style={{ marginTop: 4 }}>
              <Text code style={{ fontSize: '11px' }}>
                TX: {record.tx_hash.slice(0, 8)}...
              </Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: '创建时间',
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
            <Title level={2} className="page-title">所有用户持有的NFT</Title>
            <Text className="page-description">管理系统中的所有NFT资产</Text>
          </div>
          <Space>
            <Search
              placeholder="搜索NFT名称、描述或用户ID"
              allowClear
              style={{ width: 300 }}
              onSearch={handleSearch}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Button 
              icon={<BarChartOutlined />} 
              onClick={fetchStats}
              loading={statsLoading}
            >
              刷新统计
            </Button>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={() => fetchNFTs(pagination.current, pagination.pageSize)}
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
          <div className="stat-title">总NFT数</div>
          <div className="stat-value">{stats?.total_nfts || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">在售NFT</div>
          <div className="stat-value" style={{ color: '#52c41a' }}>{stats?.for_sale_count || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">不在售NFT</div>
          <div className="stat-value" style={{ color: '#1890ff' }}>{stats?.not_for_sale_count || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">总价值</div>
          <div className="stat-value">{stats?.total_value || 0} HQCoin</div>
        </div>
      </div>

      <div className="card-container">

        <Table
          columns={columns}
          dataSource={filteredNFTs}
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
    </div>
  );
};

export default AdminNFTs;
