import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const RoleBasedRedirect: React.FC = () => {
  const { user, isLoading } = useAuth();

  // 如果还在加载中，显示加载状态
  if (isLoading) {
    return <div>加载中...</div>;
  }

  // 根据用户角色决定跳转页面
  if (user?.role === 'admin') {
    return <Navigate to="/mint-nft" replace />;
  }

  // 普通用户跳转到钱包页面
  return <Navigate to="/wallets" replace />;
};

export default RoleBasedRedirect;
