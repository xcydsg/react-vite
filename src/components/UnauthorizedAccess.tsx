import React from 'react';
import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { LockOutlined } from '@ant-design/icons';

const UnauthorizedAccess: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Result
      icon={<LockOutlined />}
      title="403"
      subTitle="抱歉，您没有权限访问此页面。"
      extra={
        <Button type="primary" onClick={() => navigate('/wallets')}>
          返回首页
        </Button>
      }
    />
  );
};

export default UnauthorizedAccess;
