import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Avatar, Tag, Rate, Button, Tabs, Space, Divider, Typography, Image, Empty, Badge } from 'antd';
import { EnvironmentOutlined, MessageOutlined, CalendarOutlined, CheckCircleFilled, ShopOutlined, UserOutlined } from '@ant-design/icons';
import { userService, bookingService } from '../../services/authService';
import { formatCurrency, getInitials, getAvatarColor, buildImageUrl } from '../../utils/helpers';
import LoadingSpinner from '../common/LoadingSpinner';
import ReviewCard from '../common/ReviewCard';

const { Title, Text, Paragraph } = Typography;

const TailorDetails = () => {
    const { tailorId } = useParams();
    const navigate = useNavigate();
    const [tailor, setTailor] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [tailorRes, reviewsRes] = await Promise.all([
                    userService.getTailorById(tailorId),
                    bookingService.getTailorReviews(tailorId)
                ]);
                setTailor(tailorRes.data);
                setReviews(reviewsRes.data.reviews || []);
            } catch (err) {
                message.error('Failed to load tailor details');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [tailorId]);

    if (loading) return <LoadingSpinner fullScreen />;
    if (!tailor) return <Empty description="Tailor not found" />;

    const { user, profile } = tailor;

    return (
        <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
            <Row gutter={[24, 24]}>
                {/* Left Column: Profile Card */}
                <Col xs={24} md={8}>
                    <Card style={{ borderRadius: 20, textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                        <Avatar
                            size={120}
                            src={buildImageUrl(user?.profileImage)}
                            style={{ background: getAvatarColor(user?.name), fontSize: 48, fontWeight: 700, marginBottom: 16 }}
                        >
                            {!user?.profileImage && getInitials(user?.name)}
                        </Avatar>
                        <Title level={3} style={{ margin: 0 }}>
                            {user?.name}
                            {profile?.verificationStatus === 'verified' && (
                                <CheckCircleFilled style={{ color: '#6c5ce7', fontSize: 18, marginLeft: 8 }} />
                            )}
                        </Title>
                        <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>{profile?.shopName || 'Independent Tailor'}</Text>

                        <Space style={{ marginBottom: 16 }}>
                            <Badge status="success" text="Verified Artist" />
                            <Divider type="vertical" />
                            <Text strong>{profile?.experience || 0} Years Exp.</Text>
                        </Space>

                        <div style={{ marginBottom: 20 }}>
                            <Rate disabled value={profile?.rating} allowHalf />
                            <div style={{ fontWeight: 700, fontSize: 18, marginTop: 4 }}>{profile?.rating?.toFixed(1)} <Text type="secondary" style={{ fontSize: 14, fontWeight: 400 }}>({profile?.totalReviews || 0} reviews)</Text></div>
                        </div>

                        <Space direction="vertical" style={{ width: '100%' }}>
                            <Button
                                type="primary"
                                icon={<CalendarOutlined />}
                                block
                                size="large"
                                onClick={() => navigate(`/customer/tailors/${user?._id}`)}
                                style={{ borderRadius: 10, background: 'linear-gradient(135deg,#6c5ce7,#a29bfe)', height: 48 }}
                            >
                                Book Appointment
                            </Button>
                            <Button
                                icon={<MessageOutlined />}
                                block
                                size="large"
                                onClick={() => navigate(`/chat?tailorId=${user?._id}`)}
                                style={{ borderRadius: 10, height: 48 }}
                            >
                                Chat Now
                            </Button>
                        </Space>

                        <Divider style={{ margin: '20px 0' }} />

                        <div style={{ textAlign: 'left' }}>
                            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                                <EnvironmentOutlined style={{ color: '#6c5ce7', marginTop: 4 }} />
                                <div>
                                    <div style={{ fontWeight: 600 }}>Location</div>
                                    <Text type="secondary">{user?.address?.city}, {user?.address?.state}</Text>
                                    <div style={{ fontSize: 12, color: '#aaa' }}>{user?.address?.street}</div>
                                </div>
                            </div>
                        </div>
                    </Card>
                </Col>

                {/* Right Column: Portfolio & Services */}
                <Col xs={24} md={16}>
                    <Card style={{ borderRadius: 20, boxShadow: '0 4px 24px rgba(0,0,0,0.05)' }}>
                        <Tabs defaultActiveKey="1" items={[
                            {
                                key: '1',
                                label: 'Portfolio',
                                children: (
                                    <div style={{ padding: '10px 0' }}>
                                        {profile?.portfolio?.length > 0 ? (
                                            <Row gutter={[16, 16]}>
                                                {profile.portfolio.map((item, idx) => (
                                                    <Col xs={12} sm={8} key={idx}>
                                                        <Card
                                                            hoverable
                                                            cover={<Image alt={item.description} src={buildImageUrl(item.imageUrl)} style={{ height: 180, objectFit: 'cover' }} />}
                                                            bodyStyle={{ padding: 12 }}
                                                        >
                                                            <Card.Meta description={item.description} />
                                                        </Card>
                                                    </Col>
                                                ))}
                                            </Row>
                                        ) : (
                                            <Empty description="No portfolio items yet" />
                                        )}
                                    </div>
                                )
                            },
                            {
                                key: '2',
                                label: 'Services & Pricing',
                                children: (
                                    <div style={{ padding: '10px 0' }}>
                                        {profile?.services?.map((svc, idx) => (
                                            <div key={idx} style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                padding: '16px 20px',
                                                background: '#f8f9fe',
                                                borderRadius: 12,
                                                marginBottom: 12
                                            }}>
                                                <div>
                                                    <div style={{ fontWeight: 700, fontSize: 16 }}>{svc.name}</div>
                                                    <Text type="secondary">{svc.description || 'Standard service'}</Text>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ color: '#6c5ce7', fontWeight: 800, fontSize: 18 }}>{formatCurrency(svc.price)}</div>
                                                    <Tag color="cyan">~{svc.duration} Days</Tag>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )
                            },
                            {
                                key: '3',
                                label: 'About',
                                children: (
                                    <div style={{ padding: '10px 0' }}>
                                        <Title level={4}>Professional Bio</Title>
                                        <Paragraph style={{ fontSize: 16, color: '#555', lineHeight: 1.8 }}>
                                            {profile?.bio || 'No bio provided.'}
                                        </Paragraph>
                                        <Divider />
                                        <Title level={4}>Specialties</Title>
                                        <Space wrap>
                                            {profile?.specialties?.map(s => <Tag key={s} color="purple" style={{ borderRadius: 20, padding: '4px 12px' }}>{s}</Tag>)}
                                        </Space>
                                    </div>
                                )
                            },
                            {
                                key: '4',
                                label: `Reviews (${reviews.length})`,
                                children: (
                                    <div style={{ padding: '10px 0' }}>
                                        {reviews.length > 0 ? (
                                            reviews.map(rev => (
                                                <ReviewCard key={rev._id} review={rev} />
                                            ))
                                        ) : (
                                            <Empty description="No reviews yet" />
                                        )}
                                    </div>
                                )
                            }
                        ]} />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default TailorDetails;
