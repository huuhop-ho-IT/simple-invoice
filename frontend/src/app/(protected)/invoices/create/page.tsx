'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  notification,
  Row,
  Select,
  Space,
  Typography,
  Divider,
} from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { invoicesApi } from '@/lib/api';
import type { CreateInvoicePayload } from '@/types';

const { Title, Text } = Typography;

const CURRENCY_OPTIONS = [
  { label: 'AUD — Australian Dollar', value: 'AUD', symbol: 'AU$' },
  { label: 'USD — US Dollar', value: 'USD', symbol: '$' },
  { label: 'SGD — Singapore Dollar', value: 'SGD', symbol: 'S$' },
  { label: 'GBP — British Pound', value: 'GBP', symbol: '£' },
  { label: 'EUR — Euro', value: 'EUR', symbol: '€' },
  { label: 'JPY — Japanese Yen', value: 'JPY', symbol: '¥' },
];

export default function CreateInvoicePage() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onCurrencyChange = (value: string) => {
    const selected = CURRENCY_OPTIONS.find((c) => c.value === value);
    if (selected) {
      form.setFieldValue('currencySymbol', selected.symbol);
    }
  };

  const onFinish = async (values: any) => {
    setErrorMessage(null);
    setLoading(true);
    try {
      const payload: CreateInvoicePayload = {
        invoiceNumber: values.invoiceNumber,
        invoiceReference: values.invoiceReference || undefined,
        invoiceDate: values.invoiceDate,
        dueDate: values.dueDate,
        currency: values.currency,
        currencySymbol: values.currencySymbol,
        description: values.description || undefined,
        customerFullname: values.customerFullname,
        customerEmail: values.customerEmail,
        customerMobile: values.customerMobile || undefined,
        customerAddress: values.customerAddress || undefined,
        itemName: values.itemName,
        itemQuantity: Number(values.itemQuantity),
        itemRate: Number(values.itemRate),
        taxPercent: values.taxPercent !== undefined ? Number(values.taxPercent) : 10,
        discount: values.discount !== undefined ? Number(values.discount) : 0,
      };

      await invoicesApi.create(payload);

      notification.success({
        message: 'Invoice created',
        description: `Invoice ${payload.invoiceNumber} has been created successfully.`,
        placement: 'topRight',
      });

      router.push('/invoices');
    } catch (err: any) {
      const msg = err.response?.data?.message;
      if (Array.isArray(msg)) {
        setErrorMessage(msg.join(', '));
      } else {
        setErrorMessage(msg || 'Failed to create invoice');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => router.push('/invoices')}>
              Back
            </Button>
            <Title level={3} style={{ margin: 0 }}>
              New Invoice
            </Title>
          </Space>
        </Col>
      </Row>

      {errorMessage && (
        <Alert type="error" message={errorMessage} showIcon style={{ marginBottom: 16, borderRadius: 8 }} />
      )}

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ taxPercent: 10, discount: 0, currency: 'AUD', currencySymbol: 'AU$' }}
        requiredMark="optional"
      >
        <Row gutter={[16, 0]}>
          {/* Invoice Details */}
          <Col xs={24}>
            <Card title="Invoice Details" style={{ borderRadius: 8, marginBottom: 16 }}>
              <Row gutter={[16, 0]}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="invoiceNumber"
                    label="Invoice Number"
                    rules={[{ required: true, message: 'Invoice number is required' }]}
                  >
                    <Input placeholder="e.g. IV-2026-001" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="invoiceReference" label="Reference">
                    <Input placeholder="e.g. #REF-001" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Form.Item
                    name="currency"
                    label="Currency"
                    rules={[{ required: true, message: 'Currency is required' }]}
                  >
                    <Select options={CURRENCY_OPTIONS} onChange={onCurrencyChange} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Form.Item
                    name="currencySymbol"
                    label="Symbol"
                    rules={[{ required: true, message: 'Symbol is required' }]}
                  >
                    <Input placeholder="AU$" maxLength={5} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="invoiceDate"
                    label="Invoice Date"
                    rules={[
                      { required: true, message: 'Invoice date is required' },
                      {
                        pattern: /^\d{4}-\d{2}-\d{2}$/,
                        message: 'Date must be in YYYY-MM-DD format',
                      },
                    ]}
                  >
                    <Input placeholder="YYYY-MM-DD" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name="dueDate"
                    label="Due Date"
                    rules={[
                      { required: true, message: 'Due date is required' },
                      {
                        pattern: /^\d{4}-\d{2}-\d{2}$/,
                        message: 'Date must be in YYYY-MM-DD format',
                      },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          const invoiceDate = getFieldValue('invoiceDate');
                          if (!value || !invoiceDate) return Promise.resolve();
                          if (value >= invoiceDate) return Promise.resolve();
                          return Promise.reject(new Error('Due date must be on or after the invoice date'));
                        },
                      }),
                    ]}
                  >
                    <Input placeholder="YYYY-MM-DD" />
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item name="description" label="Description">
                    <Input.TextArea rows={2} placeholder="Add a note or description for this invoice..." />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* Customer Information */}
          <Col xs={24}>
            <Card title="Customer Information" style={{ borderRadius: 8, marginBottom: 16 }}>
              <Row gutter={[16, 0]}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="customerFullname"
                    label="Full Name"
                    rules={[{ required: true, message: 'Customer name is required' }]}
                  >
                    <Input placeholder="John Doe" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="customerEmail"
                    label="Email"
                    rules={[
                      { required: true, message: 'Customer email is required' },
                      { type: 'email', message: 'Please enter a valid email address' },
                    ]}
                  >
                    <Input placeholder="john@example.com" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="customerMobile" label="Mobile">
                    <Input placeholder="+61 4xx xxx xxx" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="customerAddress" label="Address">
                    <Input placeholder="123 Main St, Sydney" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* Line Item */}
          <Col xs={24}>
            <Card title="Line Item" style={{ borderRadius: 8, marginBottom: 16 }}>
              <Row gutter={[16, 0]}>
                <Col xs={24} sm={12} md={10}>
                  <Form.Item
                    name="itemName"
                    label="Item Name"
                    rules={[{ required: true, message: 'Item name is required' }]}
                  >
                    <Input placeholder="Web Development Services" />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={6} md={4}>
                  <Form.Item
                    name="itemQuantity"
                    label="Quantity"
                    rules={[
                      { required: true, message: 'Quantity is required' },
                      { type: 'number', min: 1, message: 'Must be a positive integer' },
                    ]}
                  >
                    <InputNumber min={1} precision={0} style={{ width: '100%' }} placeholder="1" />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={6} md={4}>
                  <Form.Item
                    name="itemRate"
                    label="Rate"
                    rules={[
                      { required: true, message: 'Rate is required' },
                      { type: 'number', min: 0.01, message: 'Must be a positive number' },
                    ]}
                  >
                    <InputNumber min={0.01} step={0.01} precision={2} style={{ width: '100%' }} placeholder="1000.00" />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={6} md={3}>
                  <Form.Item
                    name="taxPercent"
                    label="Tax (%)"
                    rules={[{ type: 'number', min: 0, message: 'Must be non-negative' }]}
                  >
                    <InputNumber min={0} max={100} step={1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={6} md={3}>
                  <Form.Item
                    name="discount"
                    label="Discount"
                    rules={[{ type: 'number', min: 0, message: 'Must be non-negative' }]}
                  >
                    <InputNumber min={0} step={0.01} precision={2} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Divider />

              <Row justify="end">
                <Col>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Total amount is calculated server-side upon submission.
                  </Text>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        <Row justify="end" style={{ marginTop: 8 }}>
          <Space>
            <Button onClick={() => router.push('/invoices')} disabled={loading}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />} size="large">
              Create Invoice
            </Button>
          </Space>
        </Row>
      </Form>
    </>
  );
}
