import { useState } from 'react';
import { Form, Input, Button, Card, Typography, Select, Alert, Steps, Row, Col } from 'antd';
import {
    UserOutlined, MailOutlined, LockOutlined, PhoneOutlined,
    ShopOutlined, TeamOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const { Title, Text } = Typography;
const { Option } = Select;

const Register = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [role, setRole] = useState('customer');
    const { register } = useAuth();
    const navigate = useNavigate();

    const onFinish = async (values) => {
        setLoading(true); setError('');
        try {
            // remove confirmPassword from values
            delete values.confirmPassword;
            const { user } = await register(values);
            navigate(user.role === 'tailor' ? '/tailor' : '/customer', { replace: true });
        } catch (err) {
            setError(err.message || 'Registration failed. Try again.');
        } finally { setLoading(false); }
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #1a0050 0%, #2d1b69 50%, #6c5ce7 100%)',
            padding: 24,
        }}>
            <Card style={{ width: '100%', maxWidth: 500, borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }} bodyStyle={{ padding: 40 }}>
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                    <div style={{ fontSize: 42, marginBottom: 8 }}>✂️</div>
                    <Title level={2} style={{ margin: 0, color: '#6c5ce7' }}>Create Account</Title>
                    <Text type="secondary">Join TailorApp today</Text>
                </div>

                {/* Role Selector Cards */}
                <Row gutter={12} style={{ marginBottom: 24 }}>
                    {[
                        { value: 'customer', label: 'Customer', icon: '🛍️', desc: 'Find tailors & book services' },
                        { value: 'tailor', label: 'Tailor', icon: '🧵', desc: 'Offer your tailoring skills' },
                    ].map((r) => (
                        <Col span={12} key={r.value}>
                            <div
                                onClick={() => { setRole(r.value); form.setFieldValue('role', r.value); }}
                                style={{
                                    border: `2px solid ${role === r.value ? '#6c5ce7' : '#e8e8e8'}`,
                                    borderRadius: 12, padding: 16, textAlign: 'center', cursor: 'pointer',
                                    background: role === r.value ? '#f0edff' : '#fff',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <div style={{ fontSize: 28 }}>{r.icon}</div>
                                <div style={{ fontWeight: 700, color: role === r.value ? '#6c5ce7' : '#333' }}>{r.label}</div>
                                <div style={{ fontSize: 11, color: '#888' }}>{r.desc}</div>
                            </div>
                        </Col>
                    ))}
                </Row>

                {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 20, borderRadius: 8 }} />}

                <Form form={form} onFinish={onFinish} layout="vertical" size="large" initialValues={{ role: 'customer' }}>
                    <Form.Item name="role" hidden><Input /></Form.Item>
                    <Row gutter={12}>
                        <Col span={24}>
                            <Form.Item name="name" rules={[{ required: true, message: 'Full name is required' }]}>
                                <Input prefix={<UserOutlined style={{ color: '#6c5ce7' }} />} placeholder="Full name" style={{ borderRadius: 10 }} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="email" rules={[{ required: true, type: 'email', message: 'Valid email required' }]}>
                        <Input prefix={<MailOutlined style={{ color: '#6c5ce7' }} />} placeholder="Email address" style={{ borderRadius: 10 }} />
                    </Form.Item>
                    <Form.Item name="phone" rules={[{ required: true, message: 'Phone number is required' }]}>
                        <Input prefix={<PhoneOutlined style={{ color: '#6c5ce7' }} />} placeholder="Phone number" style={{ borderRadius: 10 }} />
                    </Form.Item>
                    <Form.Item name="password" rules={[{ required: true, min: 6, message: 'Password must be at least 6 characters' }]}>
                        <Input.Password prefix={<LockOutlined style={{ color: '#6c5ce7' }} />} placeholder="Create password" style={{ borderRadius: 10 }} />
                    </Form.Item>
                    <Form.Item
                        name="confirmPassword"
                        dependencies={['password']}
                        rules={[
                            { required: true, message: 'Please confirm your password' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('password') === value) return Promise.resolve();
                                    return Promise.reject('Passwords do not match!');
                                },
                            }),
                        ]}
                    >
                        <Input.Password prefix={<LockOutlined style={{ color: '#6c5ce7' }} />} placeholder="Confirm password" style={{ borderRadius: 10 }} />
                    </Form.Item>
                    <Button
                        type="primary" htmlType="submit" loading={loading} block
                        style={{ height: 48, borderRadius: 10, fontSize: 16, fontWeight: 600, background: 'linear-gradient(135deg,#6c5ce7,#a29bfe)' }}
                    >
                        Create Account
                    </Button>
                </Form>

                <div style={{ textAlign: 'center', marginTop: 20 }}>
                    <Text type="secondary">Already have an account? </Text>
                    <Link to="/login" style={{ color: '#6c5ce7', fontWeight: 600 }}>Sign In</Link>
                </div>
            </Card>
        </div>
    );
};
export default Register;
