import React, { useState } from 'react'
import { Routes, Route, BrowserRouter } from 'react-router-dom'
import { Layout } from 'antd'
import AppHeader from './components/Layout/AppHeader'
import AppSider from './components/Layout/AppSider'
import ProtectedRoute from './components/ProtectedRoute'
import UserList from './pages/UserList'
import WalletList from './pages/WalletList'
import MintNFT from './pages/MintNFT'
import MyNFTs from './pages/MyNFTs'
import Marketplace from './pages/Marketplace'
import MyTransactions from './pages/MyTransactions'
import AllTransactions from './pages/AllTransactions'
import AdminNFTs from './pages/AdminNFTs'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'
import RoleBasedRedirect from './components/RoleBasedRedirect'
import './App.css'

const { Content } = Layout

const App: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false)

  const handleCollapse = (value: boolean) => {
    setCollapsed(value)
  }

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* 认证路由 */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* 受保护的路由 */}
        <Route path="/*" element={
          <ProtectedRoute>
            <div className="app-container">
              <AppSider onCollapse={handleCollapse} />
              <div className={`main-layout ${collapsed ? 'collapsed' : ''}`}>
                <AppHeader />
                <Content className="main-content">
                  <Routes>
                    <Route path="/" element={<RoleBasedRedirect />} />
                    <Route path="/wallets" element={<WalletList />} />
                    <Route path="/my-nfts" element={<MyNFTs />} />
                    <Route path="/marketplace" element={<Marketplace />} />
                    <Route path="/my-transactions" element={<MyTransactions />} />
                    <Route path="/mint-nft" element={
                      <ProtectedRoute requireAdmin>
                        <MintNFT />
                      </ProtectedRoute>
                    } />
                    <Route path="/users" element={
                      <ProtectedRoute requireAdmin>
                        <UserList />
                      </ProtectedRoute>
                    } />
                    <Route path="/all-transactions" element={
                      <ProtectedRoute requireAdmin>
                        <AllTransactions />
                      </ProtectedRoute>
                    } />
                    <Route path="/admin-nfts" element={
                      <ProtectedRoute requireAdmin>
                        <AdminNFTs />
                      </ProtectedRoute>
                    } />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Content>
              </div>
            </div>
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default App
