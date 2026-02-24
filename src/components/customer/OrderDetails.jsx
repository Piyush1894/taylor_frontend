import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Steps, Card, Badge, Typography, Row, Col, Button, Divider, Timeline, Empty, message, Tag, Alert } from 'antd';
import {
    ClockCircleOutlined, CheckCircleOutlined, SyncOutlined,
    MessageOutlined, ArrowLeftOutlined, ShoppingOutlined, UserOutlined
} from '@ant-design/icons';
import { bookingService } from '../../services/authService';
import { useSocket } from '../../contexts/SocketContext';
import { SOCKET_EVENTS, BOOKING_STATUS } from '../../utils/constants';
import { formatDateTime, formatCurrency, buildImageUrl } from '../../utils/helpers';
import LoadingSpinner from '../common/LoadingSpinner';

const { Title, Text } = Typography;

const OrderDetails = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const { socket } = useSocket();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchBooking = async () => {
        try {
            const { data } = await bookingService.getBookingById(bookingId);
            setBooking(data.booking);
        } catch {
            message.error('Failed to load booking');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooking();
    }, [bookingId]);

    useEffect(() => {
        if (!socket) return;
        const handleUpdate = (updated) => {
            if (updated._id === bookingId) {
                setBooking(updated);
                message.info(`Booking status updated to ${updated.status}`);
            }
        };
        socket.on(SOCKET_EVENTS.BOOKING_UPDATED, handleUpdate);
        return () => socket.off(SOCKET_EVENTS.BOOKING_UPDATED, handleUpdate);
    }, [socket, bookingId]);

    if (loading) return <LoadingSpinner fullScreen />;
    if (!booking) return <Empty description="Booking details not found" />;

    const getStatusStep = (status) => {
        switch (status) {
            case BOOKING_STATUS.PENDING: return 0;
            case BOOKING_STATUS.CONFIRMED: return 1;
            case BOOKING_STATUS.IN_PROGRESS: return 2;
            case BOOKING_STATUS.READY: return 3;
            case BOOKING_STATUS.COMPLETED: return 4;
            default: return 0;
        }
    };

    const steps = [
        { title: 'Requested', icon: <ClockCircleOutlined /> },
        { title: 'Confirmed', icon: <CheckCircleOutlined /> },
        { title: 'In Making', icon: <SyncOutlined spin={booking?.status === BOOKING_STATUS.IN_PROGRESS} /> },
        { title: 'Ready', icon: <ShoppingOutlined /> },
        { title: 'Completed', icon: <CheckCircleOutlined /> },
    ];

    return (
        <div style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/customer/bookings')} style={{ marginBottom: 20 }}>
                My Bookings
            </Button>

            <Card style={{ borderRadius: 20, boxShadow: '0 8px 32px rgba(108,92,231,0.08)', marginBottom: 24 }}>
                <Row justify="space-between" align="middle">
                    <Col>
                        <Title level={4} style={{ margin: 0 }}>Order #{booking._id.slice(-6).toUpperCase()}</Title>
                        <Text type="secondary">Placed on {formatDateTime(booking.createdAt)}</Text>
                    </Col>
                    <Col>
                        <Badge
                            status={booking?.status === 'completed' ? 'success' : 'processing'}
                            text={<Text strong style={{ fontSize: 16 }}>{booking?.status?.toUpperCase()}</Text>}
                        />
                    </Col>
                </Row>

                <Divider style={{ margin: '24px 0' }} />

                <Steps
                    current={getStatusStep(booking?.status)}
                    items={steps}
                    style={{ padding: '20px 0' }}
                />
            </Card>

            <Row gutter={24}>
                <Col xs={24} md={16}>
                    <Card title="Package Details" style={{ borderRadius: 16, marginBottom: 24 }}>
                        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
                            <ShoppingOutlined style={{ fontSize: 24, color: '#6c5ce7' }} />
                            <div>
                                <div style={{ fontWeight: 700 }}>{booking.serviceId?.name}</div>
                                <Text type="secondary">{booking.serviceId?.description}</Text>
                            </div>
                        </div>
                        <Divider dashed />
                        <Title level={5}>Timeline</Title>
                        <Timeline
                            items={[
                                { color: 'green', children: `Order placed - ${formatDateTime(booking.createdAt)}` },
                                booking.status !== 'pending' && { color: 'green', children: `Tailor confirmed request - ${formatDateTime(booking.updatedAt)}` },
                                booking.status === 'ready' && { color: 'blue', children: 'Outfit is ready for pickup/delivery!' },
                            ].filter(Boolean)}
                        />
                    </Card>

                    <Card title="Measurements & Design" style={{ borderRadius: 16 }}>
                        <Row gutter={[16, 24]}>
                            {booking.measurements && Object.entries(booking.measurements).map(([key, value]) => (
                                <Col span={12} key={key}>
                                    <Text strong block style={{ fontSize: 12, color: '#888', textTransform: 'uppercase' }}>
                                        {key.replace(/([A-Z])/g, ' $1')}
                                    </Text>
                                    <Text style={{ fontSize: 16 }}>{value || 'N/A'}</Text>
                                </Col>
                            ))}
                        </Row>
                        <Divider dashed />
                        <Title level={5} style={{ fontSize: 14 }}>Fabric Details</Title>
                        <Text>{booking.fabricDetails || 'No specific fabric details provided.'}</Text>
                    </Card>
                </Col>

                <Col xs={24} md={8}>
                    <Card style={{ borderRadius: 16, textAlign: 'center', marginBottom: 24 }}>
                        <Title level={5}>Assigned Tailor</Title>
                        <div style={{ margin: '16px 0' }}>
                            <img
                                src={buildImageUrl(booking.tailorId?.profileImage)}
                                style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', marginBottom: 12 }}
                                alt="tailor"
                            />
                            <div style={{ fontWeight: 700, fontSize: 18 }}>{booking.tailorId?.name}</div>
                        </div>
                        <Button
                            type="primary"
                            icon={<MessageOutlined />}
                            block
                            style={{ borderRadius: 8 }}
                            onClick={() => navigate(`/chat?tailorId=${booking.tailorId?._id}`)}
                        >
                            Chat with Tailor
                        </Button>
                    </Card>

                    <Card title="Order Summary" style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                            <Text>Service Price</Text>
                            <Text strong>{formatCurrency(booking.totalAmount)}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                            <Text>Status</Text>
                            <Tag color="purple">{booking.status.toUpperCase()}</Tag>
                        </div>
                        <Divider style={{ margin: '12px 0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <Text strong>Total Paid</Text>
                            <Title level={4} style={{ margin: 0, color: '#6c5ce7' }}>{formatCurrency(booking.totalAmount)}</Title>
                        </div>

                        {booking.status === BOOKING_STATUS.COMPLETED && !booking.isReviewed && (
                            <Button
                                type="primary"
                                block
                                size="large"
                                onClick={() => navigate(`/customer/bookings/${booking._id}/review`)}
                                style={{
                                    borderRadius: 12,
                                    background: 'linear-gradient(135deg, #fdcb6e, #fab1a0)',
                                    border: 'none',
                                    height: 54,
                                    fontWeight: 700,
                                    color: '#fff',
                                    boxShadow: '0 4px 15px rgba(253, 203, 110, 0.3)'
                                }}
                            >
                                Write a Review
                            </Button>
                        )}
                        {booking.isReviewed && (
                            <Alert
                                message="Review Submitted"
                                type="success"
                                showIcon
                                style={{ borderRadius: 12 }}
                            />
                        )}
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default OrderDetails;
