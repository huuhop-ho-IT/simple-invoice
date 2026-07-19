'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout, Menu, Avatar, Dropdown, Typography, Space, Spin } from 'antd';
import { FileTextOutlined, LogoutOutlined, UserOutlined, PlusOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';

const { Header, Content } = Layout;
const { Text } = Typography;

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!user) return null;

  const userMenuItems = [
    {
      key: 'profile',
      label: (
        <Space direction="vertical" size={2} style={{ padding: '4px 0' }}>
          <Text strong>{user.fullname}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>{user.email}</Text>
        </Space>
      ),
      disabled: true,
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Sign out',
      onClick: () => {
        logout();
        router.push('/login');
      },
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          background: '#001529',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <Space size={24}>
          <Link href="/invoices" style={{ color: '#fff', textDecoration: 'none' }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: 700, letterSpacing: 0.5 }}>
              SimpleInvoice
            </Text>
          </Link>

          <Menu
            theme="dark"
            mode="horizontal"
            style={{ background: 'transparent', border: 'none', minWidth: 200 }}
            selectedKeys={[]}
            items={[
              {
                key: 'invoices',
                icon: <FileTextOutlined />,
                label: <Link href="/invoices">Invoices</Link>,
              },
              {
                key: 'create',
                icon: <PlusOutlined />,
                label: <Link href="/invoices/create">New Invoice</Link>,
              },
            ]}
          />
        </Space>

        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
          <Space style={{ cursor: 'pointer' }}>
            <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1677ff' }} />
            <Text style={{ color: '#fff', display: 'none' }} className="user-name">
              {user.fullname}
            </Text>
          </Space>
        </Dropdown>
      </Header>

      <Content style={{ padding: '24px', background: '#f5f5f5', minHeight: 'calc(100vh - 64px)' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          {children}
        </div>
      </Content>
    </Layout>
  );
}
