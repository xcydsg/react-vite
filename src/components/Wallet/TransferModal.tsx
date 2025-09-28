import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Button,
  Space,
  message,
  Typography,
  Divider,
  Card
} from 'antd';
import { SendOutlined, CopyOutlined } from '@ant-design/icons';
import { walletService } from '@/services/wallet';
import { Wallet, TransferRequest } from '@/types/wallet';

const { Text } = Typography;

interface TransferModalProps {
  visible: boolean;
  wallet: Wallet;
  onCancel: () => void;
  onSuccess: () => void;
}

const TransferModal: React.FC<TransferModalProps> = ({
  visible,
  wallet,
  onCancel,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleTransfer = async (values: TransferRequest) => {
    setLoading(true);
    try {
      const response = await walletService.transferHQCoin(values);
      if (response.code === 200) {
        message.success('HQCoin转账交易已创建');
        onSuccess();
      } else {
        message.error(response.message || '转账失败');
      }
    } catch (error: any) {
      message.error('转账失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAddress = async () => {
    const success = await walletService.copyToClipboard(wallet.address);
    if (success) {
      message.success('地址已复制到剪贴板');
    } else {
      message.error('复制失败');
    }
  };

  const validateAddress = (_: any, value: string) => {
    if (!value) {
      return Promise.reject('请输入接收地址');
    }
    if (!walletService.validateAddress(value)) {
      return Promise.reject('请输入有效的以太坊地址');
    }
    if (value.toLowerCase() === wallet.address.toLowerCase()) {
      return Promise.reject('不能向自己转账');
    }
    return Promise.resolve();
  };

  const validateAmount = (_: any, value: string) => {
    if (!value) {
      return Promise.reject('请输入转账金额');
    }
    const amount = parseFloat(value);
    if (isNaN(amount) || amount <= 0) {
      return Promise.reject('请输入有效的金额');
    }
    const balance = parseFloat(wallet.hqcoin_balance);
    if (amount > balance) {
      return Promise.reject('HQCoin余额不足');
    }
    return Promise.resolve();
  };


  return (
    <Modal
      title={
        <Space>
          <SendOutlined />
          <span>转账HQCoin</span>
        </Space>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={600}
    >

      <Card style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text type="secondary">发送方钱包</Text>
            <div style={{ marginTop: 4 }}>
              <Space>
                <Text code>{walletService.truncateAddress(wallet.address)}</Text>
                <Button 
                  type="text" 
                  size="small" 
                  icon={<CopyOutlined />}
                  onClick={handleCopyAddress}
                />
              </Space>
            </div>
          </div>
          <div>
            <Text type="secondary">当前HQCoin余额</Text>
            <div style={{ marginTop: 4 }}>
              <Text strong style={{ color: '#52c41a' }}>
                {walletService.formatHQCoinBalance(wallet.hqcoin_balance)} HQCoin
              </Text>
            </div>
          </div>
        </Space>
      </Card>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleTransfer}
        initialValues={{
          from_wallet_id: wallet.id,
        }}
      >
        <Form.Item
          name="from_wallet_id"
          label="发送钱包ID"
        >
          <Input disabled />
        </Form.Item>

        <Form.Item
          name="to_address"
          label="接收地址"
          rules={[{ validator: validateAddress }]}
        >
          <Input 
            placeholder="0x..." 
            style={{ fontFamily: 'monospace' }}
          />
        </Form.Item>

        <Form.Item
          name="amount"
          label="转账金额 (HQCoin)"
          rules={[{ validator: validateAmount }]}
        >
          <Input 
            placeholder="0.0" 
            type="number"
            step="0.01"
            min="0"
          />
        </Form.Item>

        <Divider />

        <Form.Item>
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={onCancel}>
              取消
            </Button>
            <Button 
              type="primary" 
              htmlType="submit"
              loading={loading}
              icon={<SendOutlined />}
            >
              发送交易
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TransferModal;
