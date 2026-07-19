'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Card, Typography, Alert, Space } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '@/hooks/use-auth';
import { authApi } from '@/lib/api';

const { Title, Text } = Typography;

interface LoginFormValues {
  email: string;
  password: string;
}

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: LoginFormValues) => {
    setErrorMessage(null);
    setLoading(true);
    try {
      const { accessToken } = await authApi.login(values.email, values.password);
      await login(accessToken);
      router.push('/invoices');
    } catch (err: any) {
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setErrorMessage(typeof message === 'string' ? message : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '16px',
      }}
    >
      <Card
        style={{ width: '100%', maxWidth: 420, borderRadius: 12, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
        bodyStyle={{ padding: '40px 36px' }}
      >
        <Space direction="vertical" size={8} style={{ width: '100%', marginBottom: 32, textAlign: 'center' }}>
          <Title level={2} style={{ margin: 0, color: '#1a1a2e' }}>
            SimpleInvoice
          </Title>
          <Text type="secondary">Sign in to manage your invoices</Text>
        </Space>

        {errorMessage && (
          <Alert message={errorMessage} type="error" showIcon style={{ marginBottom: 24, borderRadius: 8 }} />
        )}

        <Form layout="vertical" onFinish={onFinish} requiredMark={false} size="large">
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email address' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="admin@simpleinvoice.com" autoComplete="email" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please enter your password' }]}
            style={{ marginBottom: 32 }}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Enter your password" autoComplete="current-password" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            style={{ height: 48, borderRadius: 8, fontSize: 16, fontWeight: 600 }}
          >
            Sign In
          </Button>
        </Form>
      </Card>
    </div>
  );
}
