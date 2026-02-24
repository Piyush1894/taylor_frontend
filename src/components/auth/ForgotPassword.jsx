import { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Typography, message, Result } from 'antd';
import { MailOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

const { Title, Text } = Typography;

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const onFinish = async (values) => {
        setLoading(true);
        try {
            await authService.forgotPassword(values.email);
            setSuccess(true);
        } catch (err) {
            message.error(err.message || 'Failed to send reset link');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8f9fe' }}>
                <Card style={{ width: 400, borderRadius: 20, textAlign: 'center', padding: 20 }}>
                    <Result
                        status="success"
                        title="Reset Link Sent!"
                        subTitle="We've sent an email with instructions to reset your password. Please check your inbox."
                        extra={[
                            <Button type="primary" key="login" onClick={() => navigate('/login')} style={{ borderRadius: 8 }}>
                                Back to Login
                            </Button>
                        ]}
                    />
                </Card>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8f9fe' }}>
            <Card style={{ width: 420, borderRadius: 20, boxShadow: '0 8px 32px rgba(108,92,231,0.1)', padding: '20px' }}>
                <Button
                    type="text"
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate('/login')}
                    style={{ marginBottom: 16 }}
                >
                    Back to Login
                </Button>

                <Title level={2} style={{ margin: 0 }}>Forgot Password?</Title>
                <Text type="secondary" style={{ display: 'block', marginBottom: 32 }}>
                    Enter your email address and we'll send you a link to reset your password.
                </Text>

                <Form layout="vertical" onFinish={onFinish}>
                    <Form.Item
                        name="email"
                        label="Email Address"
                        rules={[
                            { required: true, message: 'Please enter your email' },
                            { type: 'email', message: 'Please enter a valid email' }
                        ]}
                    >
                        <Input prefix={<MailOutlined style={{ color: '#aaa' }} />} placeholder="email@example.com" style={{ height: 45, borderRadius: 8 }} />
                    </Form.Item>

                    <Button
                        type="primary"
                        htmlType="submit"
                        block
                        loading={loading}
                        size="large"
                        style={{ background: 'linear-gradient(135deg,#6c5ce7,#a29bfe)', borderRadius: 10, height: 50, marginTop: 12, fontWeight: 700 }}
                    >
                        Send Reset Link
                    </Button>
                </Form>
            </Card>
        </div>
    );
};

export default ForgotPassword;
