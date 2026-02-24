import { Card, Avatar, Tag, Rate, Button, Space, Tooltip, Badge } from 'antd';
import { EnvironmentOutlined, StarFilled, MessageOutlined, CalendarOutlined, CheckCircleFilled } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../contexts/SocketContext';
import { getInitials, getAvatarColor, formatCurrency, buildImageUrl } from '../../utils/helpers';

const TailorCard = ({ tailor }) => {
    const navigate = useNavigate();
    const { isUserOnline } = useSocket();
    const user = tailor.userId || tailor;
    const profile = tailor;
    const online = isUserOnline(user?._id);

    const minPrice = profile.services?.length
        ? Math.min(...profile.services.map((s) => s.price))
        : null;

    return (
        <Card
            hoverable
            style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #f0f0f0', transition: 'all 0.25s', height: '100%' }}
            bodyStyle={{ padding: 20 }}
            styles={{ body: { display: 'flex', flexDirection: 'column', gap: 12 } }}
        >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Badge dot status={online ? 'success' : 'default'} offset={[-4, 36]}>
                    <Avatar
                        size={56} src={buildImageUrl(user?.profileImage)}
                        style={{ background: getAvatarColor(user?.name), fontSize: 20, fontWeight: 700, flexShrink: 0 }}
                    >
                        {!user?.profileImage && getInitials(user?.name)}
                    </Avatar>
                </Badge>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>
                        {user?.name}
                        {profile.verificationStatus === 'verified' && (
                            <CheckCircleFilled style={{ color: '#6c5ce7', fontSize: 13, marginLeft: 4 }} />
                        )}
                    </div>
                    {profile.shopName && <div style={{ color: '#888', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile.shopName}</div>}
                </div>
            </div>

            {/* Rating & Reviews */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Rate disabled value={profile.rating} allowHalf style={{ fontSize: 13 }} />
                <span style={{ fontSize: 13, fontWeight: 600 }}>{profile.rating?.toFixed(1)}</span>
                <span style={{ fontSize: 12, color: '#aaa' }}>({profile.totalReviews} reviews)</span>
            </div>

            {/* Location */}
            {user?.address?.city && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#666' }}>
                    <EnvironmentOutlined style={{ color: '#6c5ce7' }} />
                    {user.address.city}{user.address.state && `, ${user.address.state}`}
                </div>
            )}

            {/* Specialties */}
            {profile.specialties?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {profile.specialties.slice(0, 3).map((s) => (
                        <Tag key={s} style={{ borderRadius: 20, fontSize: 11, border: '1px solid #d8d0ff', color: '#6c5ce7', background: '#f0edff' }}>{s}</Tag>
                    ))}
                    {profile.specialties.length > 3 && (
                        <Tag style={{ borderRadius: 20, fontSize: 11 }}>+{profile.specialties.length - 3}</Tag>
                    )}
                </div>
            )}

            {/* Stats */}
            <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, color: '#6c5ce7' }}>{profile.experience || 0}y</div>
                    <div style={{ fontSize: 11, color: '#aaa' }}>Experience</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, color: '#6c5ce7' }}>{profile.completedOrders || 0}</div>
                    <div style={{ fontSize: 11, color: '#aaa' }}>Orders</div>
                </div>
                {minPrice && (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 700, color: '#00b894' }}>From {formatCurrency(minPrice)}</div>
                        <div style={{ fontSize: 11, color: '#aaa' }}>Starting</div>
                    </div>
                )}
            </div>

            {/* Actions */}
            <Space style={{ marginTop: 'auto' }}>
                <Button
                    type="primary" size="small" icon={<CalendarOutlined />}
                    onClick={() => navigate(`/customer/tailors/${user?._id}`)}
                    style={{ borderRadius: 8, background: 'linear-gradient(135deg,#6c5ce7,#a29bfe)' }}
                >
                    Book Now
                </Button>
                <Button size="small" icon={<MessageOutlined />} onClick={() => navigate(`/chat?tailorId=${user?._id}`)} style={{ borderRadius: 8 }}>
                    Chat
                </Button>
            </Space>
        </Card>
    );
};
export default TailorCard;
