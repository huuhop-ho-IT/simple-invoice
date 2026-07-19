'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Input,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  DatePicker,
  Tooltip,
} from 'antd';
import { PlusOutlined, SearchOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import type { ColumnsType, SorterResult } from 'antd/es/table/interface';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import { invoicesApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';
import type { Invoice, InvoiceStatus, ListInvoicesParams } from '@/types';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Draft', value: 'draft' },
  { label: 'Pending', value: 'pending' },
  { label: 'Paid', value: 'paid' },
  { label: 'Overdue', value: 'overdue' },
];

const PAGE_SIZE_OPTIONS = ['10', '20', '50'];

export default function InvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [params, setParams] = useState<ListInvoicesParams>({
    page: 1,
    pageSize: 10,
    sortBy: undefined,
    ordering: 'DESC',
    status: '',
    keyword: '',
  });

  const [keyword, setKeyword] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const cleanParams: ListInvoicesParams = {
        page: params.page,
        pageSize: params.pageSize,
      };
      if (params.sortBy) cleanParams.sortBy = params.sortBy;
      if (params.ordering) cleanParams.ordering = params.ordering;
      if (params.status) cleanParams.status = params.status;
      if (params.keyword) cleanParams.keyword = params.keyword;
      if (params.fromDate) cleanParams.fromDate = params.fromDate;
      if (params.toDate) cleanParams.toDate = params.toDate;

      const result = await invoicesApi.list(cleanParams);
      setInvoices(result.data);
      setTotal(result.paging.total);
    } catch (err) {
      console.error('Failed to fetch invoices', err);
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleSearch = () => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      keyword,
      fromDate: dateRange?.[0]?.format('YYYY-MM-DD'),
      toDate: dateRange?.[1]?.format('YYYY-MM-DD'),
    }));
  };

  const handleReset = () => {
    setKeyword('');
    setDateRange(null);
    setParams({ page: 1, pageSize: 10, sortBy: undefined, ordering: 'DESC', status: '', keyword: '' });
  };

  const handleTableChange = (
    pagination: any,
    _filters: any,
    sorter: SorterResult<Invoice> | SorterResult<Invoice>[],
  ) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    const validSortFields = ['invoiceDate', 'dueDate', 'totalAmount'] as const;
    const sortField = validSortFields.includes(s.field as any) ? (s.field as (typeof validSortFields)[number]) : undefined;

    setParams((prev) => ({
      ...prev,
      page: pagination.current || 1,
      pageSize: pagination.pageSize || 10,
      sortBy: s.order ? sortField : undefined,
      ordering: s.order === 'ascend' ? 'ASC' : 'DESC',
    }));
  };

  const columns: ColumnsType<Invoice> = [
    {
      title: 'Invoice #',
      dataIndex: 'invoiceNumber',
      key: 'invoiceNumber',
      render: (val, record) => (
        <Button type="link" style={{ padding: 0, fontWeight: 600 }} onClick={() => router.push(`/invoices/${record.id}`)}>
          {val}
        </Button>
      ),
    },
    {
      title: 'Customer',
      dataIndex: 'customerFullname',
      key: 'customerFullname',
      ellipsis: true,
    },
    {
      title: 'Invoice Date',
      dataIndex: 'invoiceDate',
      key: 'invoiceDate',
      sorter: true,
      render: (val) => formatDate(val),
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      sorter: true,
      render: (val) => formatDate(val),
    },
    {
      title: 'Total Amount',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      sorter: true,
      align: 'right',
      render: (val, record) => (
        <Text strong>{formatCurrency(val, record.currencySymbol)}</Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      render: (val: InvoiceStatus) => (
        <Tag color={getStatusColor(val)} style={{ textTransform: 'capitalize', fontWeight: 600 }}>
          {val.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: '',
      key: 'action',
      align: 'center',
      width: 60,
      render: (_val, record) => (
        <Tooltip title="View details">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => router.push(`/invoices/${record.id}`)}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={3} style={{ margin: 0 }}>
            Invoices
          </Title>
          <Text type="secondary">{total} invoice{total !== 1 ? 's' : ''} total</Text>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => router.push('/invoices/create')}
          >
            New Invoice
          </Button>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16, borderRadius: 8 }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} sm={12} md={8} lg={7}>
            <Input
              placeholder="Search by invoice # or customer name"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onPressEnter={handleSearch}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={5} lg={4}>
            <Select
              value={params.status}
              onChange={(val) => setParams((p) => ({ ...p, page: 1, status: val }))}
              options={STATUS_OPTIONS}
              style={{ width: '100%' }}
              placeholder="Filter by status"
            />
          </Col>
          <Col xs={24} sm={16} md={8} lg={8}>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null] | null)}
              style={{ width: '100%' }}
              placeholder={['From date', 'To date']}
            />
          </Col>
          <Col xs={24} sm={8} md={3} lg={5}>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                Search
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                Reset
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Card style={{ borderRadius: 8 }}>
        <Table
          columns={columns}
          dataSource={invoices}
          rowKey="id"
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 800 }}
          pagination={{
            current: params.page,
            pageSize: params.pageSize,
            total,
            showSizeChanger: true,
            pageSizeOptions: PAGE_SIZE_OPTIONS,
            showTotal: (t) => `Total ${t} invoices`,
            onChange: (page, pageSize) => setParams((p) => ({ ...p, page, pageSize })),
          }}
          onRow={(record) => ({
            onClick: () => router.push(`/invoices/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>
    </>
  );
}
