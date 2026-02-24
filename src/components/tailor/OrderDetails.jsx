import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Typography, Button, Space, Tag, Divider, Steps, Descriptions, message, Avatar, Alert } from 'antd';
import {
    ArrowLeftOutlined,
    MessageOutlined,
    CheckCircleOutlined,
    SyncOutlined,
    ClockCircleOutlined,
    UserOutlined,
    EditOutlined
} from '@ant-design/icons';
import { bookingService } from '../../services/authService';
import { formatDateTime, formatCurrency, buildImageUrl } from '../../utils/helpers';
import { BOOKING_STATUS } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';

const { Title, Text } = Typography;

const TailorOrderDetails = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchBooking = async () => {
        try {
            const { data } = await bookingService.getBookingById(bookingId);
            setBooking(data.booking);
        } catch (err) {
            message.error('Failed to load order details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooking();
    }, [bookingId]);

    const handleStatusUpdate = async (newStatus) => {
        try {
            await bookingService.updateStatus(bookingId, { status: newStatus });
            message.success(`Status updated to ${newStatus}`);
            fetchBooking();
        } catch (err) {
            message.error(err.message || 'Failed to update status');
        }
    };

    if (loading) return <LoadingSpinner fullScreen />;
    if (!booking) return <Alert message="Order Not Found" type="error" />;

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

    const statusSteps = [
        { title: 'Requested', icon: <ClockCircleOutlined /> },
        { title: 'Confirmed', icon: <CheckCircleOutlined /> },
        { title: 'Processing', icon: <SyncOutlined spin={booking?.status === BOOKING_STATUS.IN_PROGRESS} /> },
        { title: 'Ready', icon: <CheckCircleOutlined /> },
        { title: 'Completed', icon: <CheckCircleOutlined /> },
    ];

    return (
        <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
            <Button
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/tailor/orders')}
                style={{ marginBottom: 20 }}
            >
                Back to Orders
            </Button>

            <Row gutter={[24, 24]}>
                <Col xs={24} lg={16}>
                    <Card
                        style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}
                        title={<Title level={4} style={{ margin: 0 }}>Order Details #{booking?.bookingId}</Title>}
                        extra={<Tag color="purple">{booking?.status?.toUpperCase()}</Tag>}
                    >
                        <Steps
                            current={getStatusStep(booking?.status)}
                            items={statusSteps}
                            style={{ padding: '20px 0' }}
                        />

                        <Divider />

                        <Descriptions title="Services" column={1} bordered>
                            {booking.services?.map((svc, idx) => (
                                <Descriptions.Item key={idx} label={svc.serviceName}>
                                    <Space direction="vertical">
                                        <Text>{svc.description}</Text>
                                        <Text strong>{formatCurrency(svc.price)}</Text>
                                    </Space>
                                </Descriptions.Item>
                            ))}
                        </Descriptions>

                        <Divider orientation="left">Measurements</Divider>
                        <Descriptions column={2} bordered>
                            {Object.entries(booking.measurements || {}).map(([key, value]) => (
                                <Descriptions.Item key={key} label={key.replace(/([A-Z])/g, ' $1').toUpperCase()}>
                                    {value}
                                </Descriptions.Item>
                            ))}
                        </Descriptions>

                        <Divider orientation="left">Notes & Materials</Divider>
                        <Text type="secondary" style={{ fontStyle: 'italic' }}>
                            {booking.fabricDetails || 'No specific fabric details provided.'}
                        </Text>
                    </Card>
                </Col>

                <Col xs={24} lg={8}>
                    <Card style={{ borderRadius: 16, textAlign: 'center', marginBottom: 24, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                        <Title level={5}>Customer Information</Title>
                        <div style={{ margin: '24px 0' }}>
                            <Avatar
                                size={100}
                                src={booking.customerId?.profileImage ? buildImageUrl(booking.customerId.profileImage) : null}
                                icon={<UserOutlined />}
                                style={{ border: '4px solid #f0edff' }}
                            />
                            <div style={{ marginTop: 16 }}>
                                <Title level={4} style={{ margin: 0 }}>{booking.customerId?.name}</Title>
                                <Text type="secondary">{booking.customerId?.phone}</Text>
                            </div>
                        </div>
                        <Button
                            type="primary"
                            icon={<MessageOutlined />}
                            block
                            size="large"
                            onClick={() => navigate(`/chat?participantId=${booking.customerId?._id}`)}
                            style={{ borderRadius: 10, background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)', border: 'none' }}
                        >
                            Chat with Customer
                        </Button>
                    </Card>

                    <Card style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }} title="Quick Actions">
                        <Space direction="vertical" style={{ width: '100%' }}>
                            {booking.status === BOOKING_STATUS.PENDING && (
                                <Button block type="primary" onClick={() => handleStatusUpdate(BOOKING_STATUS.CONFIRMED)}>Accept Order</Button>
                            )}
                            {booking.status === BOOKING_STATUS.CONFIRMED && (
                                <Button block type="primary" onClick={() => handleStatusUpdate(BOOKING_STATUS.IN_PROGRESS)}>Start Working</Button>
                            )}
                            {booking.status === BOOKING_STATUS.IN_PROGRESS && (
                                <Button block type="primary" onClick={() => handleStatusUpdate(BOOKING_STATUS.READY)}>Mark as Ready</Button>
                            )}
                            {booking.status === BOOKING_STATUS.READY && (
                                <Button block type="primary" onClick={() => handleStatusUpdate(BOOKING_STATUS.COMPLETED)}>Mark as Completed</Button>
                            )}
                            <Divider style={{ margin: '12px 0' }} />
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text strong>Order Value:</Text>
                                <Text strong style={{ fontSize: 20, color: '#6c5ce7' }}>{formatCurrency(booking?.totalAmount)}</Text>
                            </div>
                        </Space>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default TailorOrderDetails;
