import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Rate, Input, Button, Upload, message, Typography, Space, Divider } from 'antd';
import { StarOutlined, UploadOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { bookingService } from '../../services/authService';

const { Title, Text } = Typography;
const { TextArea } = Input;

const AddReview = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [images, setImages] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) return message.warning('Please provide a rating');
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('rating', rating);
            formData.append('comment', comment);
            images.forEach(img => {
                if (img.originFileObj) {
                    formData.append('images', img.originFileObj);
                }
            });

            await bookingService.addReview(bookingId, formData);
            message.success('Thank you for your review!');
            navigate('/customer/bookings');
        } catch (err) {
            message.error(err.message || 'Failed to submit review');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{
            minHeight: '100%',
            padding: '40px 20px',
            background: '#f8f9fe',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
        }}>
            <div style={{ maxWidth: 600, width: '100%' }}>
                <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate(-1)}
                    style={{ marginBottom: 24, borderRadius: 8, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
                >
                    Back
                </Button>

                <Card
                    style={{
                        borderRadius: 24,
                        boxShadow: '0 10px 40px rgba(108,92,231,0.08)',
                        border: 'none',
                        overflow: 'hidden'
                    }}
                    bodyStyle={{ padding: '40px' }}
                >
                    <div style={{ textAlign: 'center', marginBottom: 40 }}>
                        <Title level={2} style={{ marginBottom: 8 }}>Rate Your Order</Title>
                        <Text type="secondary" style={{ fontSize: 16 }}>
                            Help others by sharing your experience with the tailor.
                        </Text>
                    </div>

                    <div style={{
                        textAlign: 'center',
                        padding: '32px',
                        background: '#f0edff',
                        borderRadius: 20,
                        marginBottom: 32
                    }}>
                        <Rate
                            onChange={setRating}
                            value={rating}
                            style={{ fontSize: 48 }}
                        />
                        <div style={{
                            marginTop: 16,
                            fontWeight: 800,
                            fontSize: 20,
                            color: '#6c5ce7',
                            minHeight: 30
                        }}>
                            {rating === 5 ? 'Excellent! 🌟' :
                                rating === 4 ? 'Great! ✨' :
                                    rating === 3 ? 'Good 👍' :
                                        rating === 2 ? 'Fair 😐' :
                                            rating === 1 ? 'Poor 😞' : 'Swipe to Rate'}
                        </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <Text strong style={{ fontSize: 16, display: 'block', marginBottom: 12 }}>
                            Your Feedback
                        </Text>
                        <TextArea
                            rows={4}
                            placeholder="How was the fitting, quality of stitching, and communication?"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            style={{
                                borderRadius: 16,
                                padding: '16px',
                                border: '1px solid #eef0f7',
                                background: '#fcfdff'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: 40 }}>
                        <Text strong style={{ fontSize: 16, display: 'block', marginBottom: 12 }}>
                            Show it off! (Add Photos)
                        </Text>
                        <Upload
                            listType="picture-card"
                            fileList={images}
                            onChange={({ fileList }) => setImages(fileList)}
                            beforeUpload={() => false}
                            maxCount={5}
                        >
                            {images.length < 5 && (
                                <div style={{ color: '#6c5ce7' }}>
                                    <UploadOutlined style={{ fontSize: 24 }} />
                                    <div style={{ marginTop: 8, fontWeight: 600 }}>Upload</div>
                                </div>
                            )}
                        </Upload>
                    </div>

                    <Button
                        type="primary"
                        size="large"
                        block
                        loading={submitting}
                        onClick={handleSubmit}
                        style={{
                            borderRadius: 16,
                            background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)',
                            height: 60,
                            fontSize: 18,
                            fontWeight: 700,
                            border: 'none',
                            boxShadow: '0 8px 25px rgba(108,92,231,0.25)'
                        }}
                    >
                        Submit Review
                    </Button>
                </Card>
            </div>
        </div>
    );
};

export default AddReview;
