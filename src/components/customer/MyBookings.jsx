import { useState, useEffect } from 'react';
import { Tabs, Table, Tag, Button, Space, Empty, Avatar, Tooltip, Badge } from 'antd';
import { MessageOutlined, EyeOutlined, StarOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { bookingService } from '../../services/authService';
import { BOOKING_STATUS_LABELS } from '../../utils/constants';
import { formatDate, formatCurrency, buildImageUrl, getInitials, getAvatarColor } from '../../utils/helpers';
import { useAuth } from '../../contexts/AuthContext';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const navigate = useNavigate();
    const { user } = useAuth();

    const fetchBookings = async (status) => {
        setLoading(true);
        try {
            const params = status && status !== 'all' ? { status } : {};
            const { data } = await bookingService.getMyBookings(params);
            setBookings(data.bookings);
        } catch { } finally { setLoading(false); }
    };

    useEffect(() => { fetchBookings(activeTab); }, [activeTab]);

    const isCustomer = user?.role === 'customer';

    const columns = [
        {
            title: 'Booking ID', dataIndex: 'bookingId', key: 'bookingId', width: 140,
            render: (id) => <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#6c5ce7' }}>#{id}</span>,
        },
        {
            title: isCustomer ? 'Tailor' : 'Customer', key: 'person', width: 180,
            render: (_, r) => {
                const person = isCustomer ? r.tailorId : r.customerId;
                if (!person) return '—';
                return (
                    <Space>
                        <Avatar size={32} src={buildImageUrl(person.profileImage)} style={{ background: getAvatarColor(person.name) }}>
                            {!person.profileImage && getInitials(person.name)}
                        </Avatar>
                        <span style={{ fontWeight: 500 }}>{person.name}</span>
                    </Space>
                );
            },
        },
        {
            title: 'Services', key: 'services', render: (_, r) => (
                <Space wrap size={4}>
                    {r.services?.slice(0, 2).map((s, i) => <Tag key={i} style={{ borderRadius: 6, fontSize: 11 }}>{s.serviceName}</Tag>)}
                    {r.services?.length > 2 && <Tag style={{ borderRadius: 6, fontSize: 11 }}>+{r.services.length - 2}</Tag>}
                </Space>
            ),
        },
        {
            title: 'Amount', dataIndex: 'totalAmount', key: 'amount', width: 110,
            render: (v) => <span style={{ fontWeight: 700, color: '#00b894' }}>{formatCurrency(v)}</span>,
        },
        {
            title: 'Date', dataIndex: 'bookingDate', key: 'date', width: 110,
            render: (d) => formatDate(d),
        },
        {
            title: 'Status', dataIndex: 'status', key: 'status', width: 140,
            render: (s) => {
                const info = BOOKING_STATUS_LABELS[s] || { label: s, color: 'default' };
                return <Tag color={info.color} style={{ borderRadius: 10, fontWeight: 600 }}>{info.label}</Tag>;
            },
        },
        {
            title: 'Actions', key: 'actions', width: 140,
            render: (_, r) => (
                <Space size={4}>
                    <Tooltip title="View Details">
                        <Button size="small" type="text" icon={<EyeOutlined />} onClick={() => navigate(`/customer/bookings/${r._id}`)} />
                    </Tooltip>
                    {r.conversationId && (
                        <Tooltip title="Open Chat">
                            <Button size="small" type="text" icon={<MessageOutlined style={{ color: '#6c5ce7' }} />}
                                onClick={() => navigate(`/chat?conversationId=${r.conversationId}`)} />
                        </Tooltip>
                    )}
                    {r.status === 'completed' && isCustomer && !r.isReviewed && (
                        <Tooltip title="Add Review">
                            <Button size="small" type="text" icon={<StarOutlined style={{ color: '#fdcb6e' }} />}
                                onClick={() => navigate(`/customer/bookings/${r._id}/review`)} />
                        </Tooltip>
                    )}
                </Space>
            ),
        },
    ];

    const tabs = [
        { key: 'all', label: 'All' },
        { key: 'pending', label: '⏳ Pending' },
        { key: 'tailor_accepted', label: '✅ Accepted' },
        { key: 'customer_confirmed', label: '🤝 Confirmed' },
        { key: 'in_progress', label: '🔧 In Progress' },
        { key: 'completed', label: '🎉 Completed' },
        { key: 'cancelled', label: '❌ Cancelled' },
    ];

    return (
        <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>My Bookings</h2>
                <p style={{ color: '#888', margin: 0 }}>Track all your tailoring appointments</p>
            </div>
            <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
                <Tabs
                    activeKey={activeTab}
                    onChange={(k) => { setActiveTab(k); }}
                    items={tabs.map((t) => ({ key: t.key, label: t.label }))}
                    style={{ marginBottom: 16 }}
                />
                <Table
                    columns={columns} dataSource={bookings} rowKey="_id" loading={loading}
                    pagination={{ pageSize: 10, showSizeChanger: false }}
                    locale={{ emptyText: <Empty description="No bookings found" /> }}
                    scroll={{ x: 800 }}
                />
            </div>
        </div>
    );
};
export default MyBookings;
