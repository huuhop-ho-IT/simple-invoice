'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Button,
  Card,
  Col,
  Descriptions,
  Row,
  Skeleton,
  Space,
  Tag,
  Typography,
  Table,
  Divider,
  Alert,
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { invoicesApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';
import type { Invoice, InvoiceItem } from '@/types';

const { Title, Text } = Typography;

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const data = await invoicesApi.getById(id);
        setInvoice(data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load invoice');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <Card>
        <Skeleton active paragraph={{ rows: 10 }} />
      </Card>
    );
  }

  if (error || !invoice) {
    return (
      <Alert
        type="error"
        message="Invoice not found"
        description={error || 'The requested invoice does not exist.'}
        action={
          <Button onClick={() => router.push('/invoices')}>Back to list</Button>
        }
      />
    );
  }

  const itemColumns = [
    { title: '#', dataIndex: 'index', key: 'index', render: (_: any, __: any, i: number) => i + 1, width: 50 },
    { title: 'Item Name', dataIndex: 'name', key: 'name' },
    { title: 'Quantity', dataIndex: 'quantity', key: 'quantity', align: 'right' as const },
    {
      title: 'Rate',
      dataIndex: 'rate',
      key: 'rate',
      align: 'right' as const,
      render: (val: number) => formatCurrency(val, invoice.currencySymbol),
    },
    {
      title: 'Amount',
      key: 'amount',
      align: 'right' as const,
      render: (_: any, record: InvoiceItem) => (
        <Text strong>{formatCurrency(record.quantity * record.rate, invoice.currencySymbol)}</Text>
      ),
    },
  ];

  return (
    <>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => router.push('/invoices')}>
              Back
            </Button>
            <Title level={3} style={{ margin: 0 }}>
              Invoice {invoice.invoiceNumber}
            </Title>
            <Tag
              color={getStatusColor(invoice.status)}
              style={{ textTransform: 'capitalize', fontWeight: 600, fontSize: 13 }}
            >
              {invoice.status.toUpperCase()}
            </Tag>
          </Space>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Invoice Information */}
        <Col xs={24} md={12}>
          <Card title="Invoice Information" style={{ borderRadius: 8 }}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Invoice Number">
                <Text strong>{invoice.invoiceNumber}</Text>
              </Descriptions.Item>
              {invoice.invoiceReference && (
                <Descriptions.Item label="Reference">{invoice.invoiceReference}</Descriptions.Item>
              )}
              <Descriptions.Item label="Invoice Date">{formatDate(invoice.invoiceDate)}</Descriptions.Item>
              <Descriptions.Item label="Due Date">{formatDate(invoice.dueDate)}</Descriptions.Item>
              <Descriptions.Item label="Currency">
                {invoice.currency} ({invoice.currencySymbol})
              </Descriptions.Item>
              {invoice.description && (
                <Descriptions.Item label="Description">{invoice.description}</Descriptions.Item>
              )}
              <Descriptions.Item label="Created At">{formatDate(invoice.createdAt)}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Customer Information */}
        <Col xs={24} md={12}>
          <Card title="Customer Information" style={{ borderRadius: 8 }}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Full Name">
                <Text strong>{invoice.customerFullname}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Email">{invoice.customerEmail}</Descriptions.Item>
              {invoice.customerMobile && (
                <Descriptions.Item label="Mobile">{invoice.customerMobile}</Descriptions.Item>
              )}
              {invoice.customerAddress && (
                <Descriptions.Item label="Address">{invoice.customerAddress}</Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>

        {/* Line Items */}
        <Col xs={24}>
          <Card title="Line Items" style={{ borderRadius: 8 }}>
            <Table
              columns={itemColumns}
              dataSource={invoice.items}
              rowKey="id"
              pagination={false}
              size="small"
            />

            <Divider />

            <Row justify="end">
              <Col xs={24} sm={12} md={8}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Row justify="space-between">
                    <Text type="secondary">Subtotal</Text>
                    <Text>{formatCurrency(invoice.invoiceSubTotal, invoice.currencySymbol)}</Text>
                  </Row>
                  <Row justify="space-between">
                    <Text type="secondary">Tax</Text>
                    <Text>{formatCurrency(invoice.totalTax, invoice.currencySymbol)}</Text>
                  </Row>
                  {invoice.totalDiscount > 0 && (
                    <Row justify="space-between">
                      <Text type="secondary">Discount</Text>
                      <Text type="danger">- {formatCurrency(invoice.totalDiscount, invoice.currencySymbol)}</Text>
                    </Row>
                  )}
                  <Divider style={{ margin: '8px 0' }} />
                  <Row justify="space-between">
                    <Text strong style={{ fontSize: 16 }}>Total Amount</Text>
                    <Text strong style={{ fontSize: 16 }}>
                      {formatCurrency(invoice.totalAmount, invoice.currencySymbol)}
                    </Text>
                  </Row>
                  <Row justify="space-between">
                    <Text type="secondary">Amount Paid</Text>
                    <Text style={{ color: '#52c41a' }}>{formatCurrency(invoice.totalPaid, invoice.currencySymbol)}</Text>
                  </Row>
                  <Row
                    justify="space-between"
                    style={{ background: '#fafafa', padding: '8px 12px', borderRadius: 6, marginTop: 4 }}
                  >
                    <Text strong>Balance Due</Text>
                    <Text strong style={{ color: invoice.balanceAmount > 0 ? '#ff4d4f' : '#52c41a', fontSize: 16 }}>
                      {formatCurrency(invoice.balanceAmount, invoice.currencySymbol)}
                    </Text>
                  </Row>
                </Space>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </>
  );
}
