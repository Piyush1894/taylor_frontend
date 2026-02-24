import { Card, Rate, Avatar, Typography, Space, Image, Divider } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { formatDate, buildImageUrl, getInitials, getAvatarColor } from '../../utils/helpers';

const { Text, Paragraph } = Typography;

const ReviewCard = ({ review }) => {
    const { customerId, rating, comment, images, createdAt, response } = review;

    return (
        <Card
            style={{
                borderRadius: 16,
                marginBottom: 16,
                boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                border: '1px solid #f0f2f5'
            }}
            bodyStyle={{ padding: '20px' }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <Space>
                    <Avatar
                        src={buildImageUrl(customerId?.profileImage)}
                        style={{ background: getAvatarColor(customerId?.name) }}
                        icon={!customerId?.profileImage && <UserOutlined />}
                    >
                        {!customerId?.profileImage && getInitials(customerId?.name)}
                    </Avatar>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{customerId?.name || 'Customer'}</div>
                        <Text type="secondary" style={{ fontSize: 12 }}>{formatDate(createdAt)}</Text>
                    </div>
                </Space>
                <Rate disabled defaultValue={rating} style={{ fontSize: 14 }} />
            </div>

            <Paragraph style={{ fontSize: 15, color: '#444', marginBottom: images?.length > 0 ? 16 : 0 }}>
                {comment}
            </Paragraph>

            {images?.length > 0 && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                    {images.map((img, idx) => (
                        <Image
                            key={idx}
                            src={buildImageUrl(img)}
                            style={{
                                width: 80,
                                height: 80,
                                borderRadius: 8,
                                objectFit: 'cover'
                            }}
                            preview={{ mask: 'View' }}
                        />
                    ))}
                </div>
            )}

            {response?.comment && (
                <div style={{
                    background: '#f9f9f9',
                    padding: '12px 16px',
                    borderRadius: 12,
                    borderLeft: '4px solid #6c5ce7',
                    marginTop: 12
                }}>
                    <Text strong style={{ display: 'block', fontSize: 13, color: '#6c5ce7', marginBottom: 4 }}>
                        Tailor Response:
                    </Text>
                    <Text style={{ fontSize: 14, fontStyle: 'italic' }}>{response.comment}</Text>
                </div>
            )}
        </Card>
    );
};

export default ReviewCard;
