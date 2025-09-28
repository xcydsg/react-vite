import React from 'react'
import { Layout, Typography, Space, Button, Avatar, Dropdown, Tag } from 'antd'
import { UserOutlined, LogoutOutlined } from '@ant-design/icons'
import { useAuth } from '@/hooks/useAuth'

const { Header } = Layout
const { Text } = Typography

const AppHeader: React.FC = () => {
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
  }

  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ]

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'red'
      case 'user':
        return 'blue'
      case 'guest':
        return 'green'
      default:
        return 'default'
    }
  }

  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin':
        return '管理员'
      case 'user':
        return '用户'
      case 'guest':
        return '访客'
      default:
        return role
    }
  }

  return (
    <Header
      style={{
        background: '#fff',
        padding: '0 24px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 1000,
      }}
    >
      <div>
        <img 
          src="./微信图片_20250928150741_31_100.png" 
          alt="UnionMate" 
          style={{ height: '32px', width: 'auto' }}
        />
      </div>

      <Space>
        {user && (
          <>
            <Tag color={getRoleColor(user.role)}>
              {getRoleText(user.role)}
            </Tag>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button type="text" style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar size="small" icon={<UserOutlined />} style={{ marginRight: 8 }} />
                <Text>{user.username}</Text>
              </Button>
            </Dropdown>
          </>
        )}
      </Space>
    </Header>
  )
}

export default AppHeader