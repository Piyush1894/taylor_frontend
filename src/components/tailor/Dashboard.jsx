import { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Button, Avatar, Space, Tabs, message, Modal } from 'antd';
import {
    CalendarOutlined, ShoppingOutlined, CheckCircleOutlined,
    StarOutlined, MessageOutlined, CloseCircleOutlined, DollarOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { tailorService } from '../../services/authService';
import { bookingService } from '../../services/authService';
import { BOOKING_STATUS_LABELS } from '../../utils/constants';
import { formatDate, formatCurrency, getInitials, getAvatarColor, buildImageUrl } from '../../utils/helpers';
import { useSocket } from '../../contexts/SocketContext';
import { SOCKET_EVENTS } from '../../utils/constants';

const TailorDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, earnings: 0, rating: 0 });
    const navigate = useNavigate();
    const { socket } = useSocket();

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const { data } = await tailorService.getBookings();
            setBookings(data.bookings);
            const total = data.total || 0;
            const pending = data.bookings.filter((b) => b.status === 'pending').length;
            const completed = data.bookings.filter((b) => b.status === 'completed').length;
            const earnings = data.bookings.filter((b) => b.status === 'completed').reduce((sum, b) => sum + b.totalAmount, 0);
            setStats({ total, pending, completed, earnings });
        } catch { } finally { setLoading(false); }
    };

    useEffect(() => {
        fetchBookings();
        if (socket) {
            socket.on(SOCKET_EVENTS.NEW_BOOKING_REQUEST, () => { fetchBookings(); message.info('🔔 New booking request received!'); });
            return () => socket.off(SOCKET_EVENTS.NEW_BOOKING_REQUEST);
        }
    }, [socket]);

    const handleRespond = async (bookingId, action, reason = '') => {
        try {
            await bookingService.respondToBooking(bookingId, { action, reason });
            message.success(`Booking ${action === 'accept' ? 'accepted' : 'rejected'} successfully.`);
            fetchBookings();
        } catch (err) {
            message.error(err.message || 'Action failed');
        }
    };

    const handleUpdateStatus = async (bookingId, status) => {
        try {
            await bookingService.updateStatus(bookingId, { status });
            message.success(`Status updated to ${status.replace(/_/g, ' ')}`);
            fetchBookings();
        } catch (err) { message.error(err.message || 'Failed to update status'); }
    };

    const statCards = [
        { title: 'Total Bookings', value: stats.total, icon: <CalendarOutlined />, color: '#6c5ce7' },
        { title: 'Pending Requests', value: stats.pending, icon: <ShoppingOutlined />, color: '#fdcb6e' },
        { title: 'Completed Orders', value: stats.completed, icon: <CheckCircleOutlined />, color: '#00b894' },
        { title: 'Total Earnings', value: formatCurrency(stats.earnings), icon: <DollarOutlined />, color: '#0984e3', isString: true },
    ];

    const columns = [
        {
            title: 'Customer', key: 'customer', render: (_, r) => {
                const c = r.customerId;
                return c ? (
                    <Space>
                        <Avatar size={32} src={buildImageUrl(c?.profileImage)} style={{ background: getAvatarColor(c?.name) }}>
                            {!c?.profileImage && getInitials(c?.name)}
                        </Avatar>
                        <div>
                            <div style={{ fontWeight: 600 }}>{c.name}</div>
                            <div style={{ fontSize: 11, color: '#aaa' }}>{c.phone}</div>
                        </div>
                    </Space>
                ) : '—';
            },
        },
        {
            title: 'Services', key: 'services', render: (_, r) => (
                <div>{r.services?.map((s, i) => <Tag key={i} style={{ borderRadius: 6, fontSize: 11 }}>{s.serviceName}</Tag>)}</div>
            ),
        },
        { title: 'Amount', dataIndex: 'totalAmount', key: 'amount', render: (v) => <span style={{ fontWeight: 700, color: '#00b894' }}>{formatCurrency(v)}</span> },
        { title: 'Date', dataIndex: 'bookingDate', key: 'date', render: (d) => formatDate(d) },
        {
            title: 'Status', dataIndex: 'status', key: 'status',
            render: (s) => {
                const info = BOOKING_STATUS_LABELS[s] || { label: s, color: 'default' };
                return <Tag color={info.color} style={{ borderRadius: 10, fontWeight: 600 }}>{info.label}</Tag>;
            },
        },
        {
            title: 'Actions', key: 'actions', render: (_, r) => (
                <Space size={4} wrap>
                    {r.status === 'pending' && (
                        <>
                            <Button size="small" type="primary" onClick={() => handleRespond(r._id, 'accept')} style={{ borderRadius: 6, background: '#00b894' }}>Accept</Button>
                            <Button size="small" danger onClick={() => { Modal.confirm({ title: 'Reject booking?', content: 'This action will notify the customer.', onOk: () => handleRespond(r._id, 'reject', 'Not available') }); }} style={{ borderRadius: 6 }}>Reject</Button>
                        </>
                    )}
                    {r.status === 'customer_confirmed' && (
                        <Button size="small" type="primary" onClick={() => handleUpdateStatus(r._id, 'in_progress')} style={{ borderRadius: 6 }}>Start Work</Button>
                    )}
                    {r.status === 'in_progress' && (
                        <Button size="small" type="primary" onClick={() => handleUpdateStatus(r._id, 'completed')} style={{ borderRadius: 6, background: '#00b894' }}>Mark Complete</Button>
                    )}
                    {r.conversationId && (
                        <Button size="small" icon={<MessageOutlined />} onClick={() => navigate(`/chat?conversationId=${r.conversationId}`)} style={{ borderRadius: 6 }}>Chat</Button>
                    )}
                </Space>
            ),
        },
    ];

    const tabs = [
        { key: 'pending', label: '⏳ Pending', filter: (b) => b.status === 'pending' },
        { key: 'active', label: '🔧 Active', filter: (b) => ['customer_confirmed', 'in_progress', 'tailor_accepted'].includes(b.status) },
        { key: 'completed', label: '✅ Completed', filter: (b) => b.status === 'completed' },
        { key: 'all', label: 'All', filter: () => true },
    ];

    return (
        <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 26, fontWeight: 700, margin: 0 }}>Tailor Dashboard</h2>
                <p style={{ color: '#888', margin: 0 }}>Manage your bookings and orders</p>
            </div>

            <Row gutter={[20, 20]} style={{ marginBottom: 28 }}>
                {statCards.map((s) => (
                    <Col xs={24} sm={12} lg={6} key={s.title}>
                        <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Statistic
                                    title={<span style={{ fontSize: 13, color: '#888' }}>{s.title}</span>}
                                    value={s.isString ? ' ' : s.value}
                                    formatter={s.isString ? () => s.value : undefined}
                                    valueStyle={{ fontSize: 28, fontWeight: 800, color: s.color }}
                                />
                                <div style={{ width: 48, height: 48, borderRadius: 12, background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: s.color }}>
                                    {s.icon}
                                </div>
                            </div>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Card style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
                <Tabs
                    items={tabs.map((t) => ({
                        key: t.key,
                        label: t.label,
                        children: (
                            <Table
                                columns={columns}
                                dataSource={bookings.filter(t.filter)}
                                rowKey="_id"
                                loading={loading}
                                pagination={{ pageSize: 8 }}
                                scroll={{ x: 900 }}
                            />
                        ),
                    }))}
                />
            </Card>
        </div>
    );
};
export default TailorDashboard;
