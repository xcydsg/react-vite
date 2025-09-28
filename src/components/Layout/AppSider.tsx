import React, { useState } from 'react'
import { Layout, Menu, Button } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  TeamOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  WalletOutlined,
  AppstoreOutlined,
  PlusOutlined,
  ShopOutlined,
  HistoryOutlined,
  BarChartOutlined,
  DatabaseOutlined,
} from '@ant-design/icons'
import { useAuth } from '@/hooks/useAuth'

const { Sider } = Layout

interface AppSiderProps {
  onCollapse?: (collapsed: boolean) => void;
}

const AppSider: React.FC<AppSiderProps> = ({ onCollapse }) => {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  const handleCollapse = (value: boolean) => {
    setCollapsed(value)
    onCollapse?.(value)
  }

  // 根据用户角色生成菜单项
  const getMenuItems = () => {
    // 管理员只显示铸造NFT、用户管理、所有交易和NFT管理
    if (user?.role === 'admin') {
      return [
        {
          key: '/mint-nft',
          icon: <PlusOutlined />,
          label: '铸造NFT',
        },
        {
          key: '/users',
          icon: <TeamOutlined />,
          label: '用户管理',
        },
        {
          key: '/all-transactions',
          icon: <BarChartOutlined />,
          label: '所有交易',
        },
        {
          key: '/admin-nfts',
          icon: <DatabaseOutlined />,
          label: 'NFT管理',
        },
      ]
    }

    // 普通用户显示基础菜单和我的交易
    return [
      {
        key: '/wallets',
        icon: <WalletOutlined />,
        label: '我的钱包',
      },
      {
        key: '/my-nfts',
        icon: <AppstoreOutlined />,
        label: '我的NFT',
      },
      {
        key: '/marketplace',
        icon: <ShopOutlined />,
        label: 'NFT市场',
      },
      {
        key: '/my-transactions',
        icon: <HistoryOutlined />,
        label: '我的交易',
      },
    ]
  }

  const menuItems = getMenuItems()

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key)
  }

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={handleCollapse}
      trigger={null}
      width={200}
      collapsedWidth={80}
      style={{
        background: '#fff',
        boxShadow: '2px 0 8px rgba(0, 0, 0, 0.1)',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 1001,
      }}
    >
      <div
        style={{
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => handleCollapse(!collapsed)}
          style={{
            fontSize: '16px',
            width: 64,
            height: 64,
          }}
        />
      </div>

      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
        style={{
          border: 'none',
          marginTop: '16px',
        }}
      />
    </Sider>
  )
}

export default AppSider
