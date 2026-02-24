import { useState } from 'react';
import { Form, Input, Button, Card, Divider, Typography, Space, Alert, Row, Col } from 'antd';
import { MailOutlined, LockOutlined, EyeTwoTone, EyeInvisibleOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const { Title, Text } = Typography;

const Login = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || '/';

    const onFinish = async (values) => {
        setLoading(true); setError('');
        try {
            const { user } = await login(values);
            navigate(user.role === 'tailor' ? '/tailor' : user.role === 'admin' ? '/admin' : '/customer', { replace: true });
        } catch (err) {
            setError(err.message || 'Login failed. Please check your credentials.');
        } finally { setLoading(false); }
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #1a0050 0%, #2d1b69 50%, #6c5ce7 100%)',
            padding: 24,
        }}>
            <Card style={{ width: '100%', maxWidth: 420, borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }} bodyStyle={{ padding: 40 }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ fontSize: 48, marginBottom: 8 }}>✂️</div>
                    <Title level={2} style={{ margin: 0, color: '#6c5ce7' }}>Welcome Back</Title>
                    <Text type="secondary">Sign in to your TailorApp account</Text>
                </div>

                {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 20, borderRadius: 8 }} />}

                <Form form={form} onFinish={onFinish} layout="vertical" size="large">
                    <Form.Item name="email" rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}>
                        <Input prefix={<MailOutlined style={{ color: '#6c5ce7' }} />} placeholder="Email address" style={{ borderRadius: 10 }} />
                    </Form.Item>
                    <Form.Item name="password" rules={[{ required: true, message: 'Password is required' }]}>
                        <Input.Password
                            prefix={<LockOutlined style={{ color: '#6c5ce7' }} />}
                            placeholder="Password"
                            iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#6c5ce7" /> : <EyeInvisibleOutlined />)}
                            style={{ borderRadius: 10 }}
                        />
                    </Form.Item>
                    <div style={{ textAlign: 'right', marginTop: -12, marginBottom: 16 }}>
                        <Link to="/forgot-password" style={{ color: '#6c5ce7', fontSize: 13 }}>Forgot password?</Link>
                    </div>
                    <Button
                        type="primary" htmlType="submit" loading={loading} block
                        style={{ height: 48, borderRadius: 10, fontSize: 16, fontWeight: 600, background: 'linear-gradient(135deg,#6c5ce7,#a29bfe)' }}
                    >
                        Sign In
                    </Button>
                </Form>

                <Divider><Text type="secondary" style={{ fontSize: 12 }}>or</Text></Divider>

                <div style={{ textAlign: 'center' }}>
                    <Text type="secondary">Don't have an account? </Text>
                    <Link to="/register" style={{ color: '#6c5ce7', fontWeight: 600 }}>Register</Link>
                </div>
            </Card>
        </div>
    );
};
export default Login;
