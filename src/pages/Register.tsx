import React from 'react';
import { Form, Input, Button, Card, Typography, Space, Divider } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { RegisterRequest, USER_ROLES } from '@/types/auth';

const { Title, Text } = Typography;

const Register: React.FC = () => {
  // const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const [form] = Form.useForm();

  const handleRegister = async (values: RegisterRequest) => {
    // 强制设置为普通用户角色
    const registerData = {
      ...values,
      role: USER_ROLES.USER
    };
    await register(registerData);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
    }}>
      <Card
        style={{
          width: '100%',
          maxWidth: 450,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          borderRadius: '12px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={2} style={{ color: '#1890ff', marginBottom: 8 }}>
            UnionMate
          </Title>
          <Text type="secondary">创建您的新账户</Text>
        </div>

        <Form
          form={form}
          name="register"
          onFinish={handleRegister}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, max: 50, message: '用户名长度应在3-50个字符之间' },
              { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线' },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="请输入用户名"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="请输入邮箱"
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, max: 50, message: '密码长度应在6-50个字符之间' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请输入密码"
              autoComplete="new-password"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="确认密码"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请再次输入密码"
              autoComplete="new-password"
            />
          </Form.Item>


          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              style={{ width: '100%', height: 48 }}
            >
              注册
            </Button>
          </Form.Item>
        </Form>

        <Divider>
          <Text type="secondary">或</Text>
        </Divider>

        <div style={{ textAlign: 'center' }}>
          <Space>
            <Text type="secondary">已有账户？</Text>
            <Link to="/login">
              <Button type="link" style={{ padding: 0 }}>
                立即登录
              </Button>
            </Link>
          </Space>
        </div>

        <div style={{ 
          marginTop: 24, 
          padding: 16, 
          background: '#f5f5f5', 
          borderRadius: 8,
          border: '1px solid #d9d9d9'
        }}>
          <Text type="secondary" style={{ fontSize: 14, display: 'block' }}>
            <strong style={{ color: '#1890ff' }}>注册说明：</strong>
          </Text>
          <Text type="secondary" style={{ fontSize: 14, display: 'block', marginTop: 8 }}>
            • 用户名只能包含字母、数字和下划线
          </Text>
          <Text type="secondary" style={{ fontSize: 14, display: 'block' }}>
            • 密码长度至少6个字符
          </Text>
          <Text type="secondary" style={{ fontSize: 14, display: 'block' }}>
            • 注册后将成为普通用户
          </Text>
          <Text type="secondary" style={{ fontSize: 14, display: 'block' }}>
            • 注册成功后需要登录才能使用系统
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default Register;
