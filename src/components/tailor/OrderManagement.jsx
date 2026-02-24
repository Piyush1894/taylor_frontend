import { useState, useEffect, useCallback } from 'react';
import { Table, Tag, Space, Button, Card, Typography, message, Modal, Select, Input } from 'antd';
import { EyeOutlined, MessageOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { tailorService, bookingService } from '../../services/authService';
import { formatDateTime, formatCurrency, buildImageUrl } from '../../utils/helpers';
import { BOOKING_STATUS } from '../../utils/constants';

const { Title, Text } = Typography;

const OrderManagement = () => {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await tailorService.getBookings();
            setBookings(data.bookings || []);
        } catch {
            message.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchBookings(); }, [fetchBookings]);

    const handleStatusUpdate = async (id, status) => {
        try {
            await bookingService.updateStatus(id, { status });
            message.success(`Status updated to ${status}`);
            fetchBookings();
        } catch (err) {
            message.error(err.message || 'Update failed');
        }
    };

    const columns = [
        {
            title: 'Order ID',
            dataIndex: '_id',
            key: 'id',
            render: (id) => <Text code>#{id.slice(-6).toUpperCase()}</Text>,
        },
        {
            title: 'Customer',
            dataIndex: 'customerId',
            key: 'customer',
            render: (cust) => (
                <Space>
                    <img
                        src={cust?.profileImage ? buildImageUrl(cust.profileImage) : '/default-avatar.png'}
                        style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }}
                        alt=""
                    />
                    <Text strong>{cust?.name || 'Customer'}</Text>
                </Space>
            ),
        },
        {
            title: 'Services',
            dataIndex: 'services',
            key: 'services',
            render: (svc) => Array.isArray(svc) ? svc.map(s => s.serviceName).join(', ') : 'Standard',
        },
        {
            title: 'Amount',
            dataIndex: 'totalAmount',
            key: 'price',
            render: (amount) => <Text strong>{formatCurrency(amount)}</Text>,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status, record) => (
                <Select
                    defaultValue={status}
                    style={{ width: 130 }}
                    onChange={(val) => handleStatusUpdate(record._id, val)}
                    bordered={false}
                    dropdownStyle={{ borderRadius: 8 }}
                >
                    {Object.values(BOOKING_STATUS).map(s => (
                        <Select.Option key={s} value={s}>
                            <Tag color={
                                s === 'completed' ? 'success' :
                                    s === 'cancelled' ? 'error' :
                                        s === 'in_progress' ? 'processing' : 'default'
                            }>
                                {s.toUpperCase()}
                            </Tag>
                        </Select.Option>
                    ))}
                </Select>
            ),
        },
        {
            title: 'Created At',
            dataIndex: 'createdAt',
            key: 'created',
            render: (date) => formatDateTime(date, 'MMM DD'),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        icon={<EyeOutlined />}
                        onClick={() => navigate(`/tailor/orders/${record._id}`)}
                    >
                        Details
                    </Button>
                    <Button
                        icon={<MessageOutlined />}
                        onClick={() => navigate(`/chat?participantId=${record.customerId?._id}`)}
                    >
                        Chat
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Title level={2}>Order Management</Title>
                <Input
                    placeholder="Search by ID or customer..."
                    prefix={<SearchOutlined />}
                    style={{ width: 300, borderRadius: 10 }}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <Card style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                <Table
                    columns={columns}
                    dataSource={bookings.filter(b =>
                        b.bookingId?.toLowerCase().includes(search.toLowerCase()) ||
                        b.customerId?.name?.toLowerCase().includes(search.toLowerCase())
                    )}
                    loading={loading}
                    rowKey="_id"
                    pagination={{ pageSize: 10 }}
                />
            </Card>
        </div>
    );
};

export default OrderManagement;
