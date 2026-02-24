import { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Row, Col, Typography, message, Upload, Divider, Avatar } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, HomeOutlined, UploadOutlined, SaveOutlined } from '@ant-design/icons';
import { userService } from '../../services/authService';
import { buildImageUrl } from '../../utils/helpers';
import { useAuth } from '../../contexts/AuthContext';

const { Title, Text } = Typography;

const CustomerProfile = () => {
    const [form] = Form.useForm();
    const { user: authUser, setUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [imageUrl, setImageUrl] = useState(authUser?.profileImage);

    useEffect(() => {
        if (authUser) {
            form.setFieldsValue({
                name: authUser.name,
                email: authUser.email,
                phone: authUser.phone,
                address: authUser.address || {},
            });
            setImageUrl(authUser.profileImage);
        }
    }, [authUser, form]);

    const handleAvatarUpload = async ({ file, onSuccess, onError }) => {
        const formData = new FormData();
        formData.append('profileImage', file);

        try {
            const { data } = await userService.updateProfile(formData);
            setImageUrl(data.user.profileImage);
            setUser(data.user);
            message.success('Profile picture updated!');
            onSuccess(null, file);
        } catch (err) {
            message.error('Failed to upload image');
            onError(err);
        }
    };

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const { data } = await userService.updateProfile(values);
            setUser(data.user);
            message.success('Profile updated successfully!');
        } catch (err) {
            message.error(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: 800, margin: '40px auto', padding: '0 20px' }}>
            <Title level={2} style={{ marginBottom: 32 }}>My Profile</Title>

            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                initialValues={authUser}
            >
                <Row gutter={24}>
                    <Col xs={24} md={8}>
                        <Card style={{ textAlign: 'center', borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                            <div style={{ position: 'relative', display: 'inline-block', marginBottom: 20 }}>
                                <Avatar
                                    size={120}
                                    src={imageUrl ? buildImageUrl(imageUrl) : null}
                                    icon={<UserOutlined />}
                                    style={{ border: '4px solid #f0edff' }}
                                />
                                <Upload
                                    showUploadList={false}
                                    customRequest={handleAvatarUpload}
                                >
                                    <Button
                                        shape="circle"
                                        icon={<UploadOutlined />}
                                        size="small"
                                        style={{ position: 'absolute', bottom: 5, right: 5, background: '#6c5ce7', color: '#fff', border: 'none' }}
                                    />
                                </Upload>
                            </div>
                            <Title level={4} style={{ margin: 0 }}>{authUser?.name}</Title>
                            <Text type="secondary">{authUser?.role?.toUpperCase()}</Text>
                            <Divider />
                            <Text type="secondary" style={{ fontSize: 12 }}>
                                Member since {new Date(authUser?.createdAt).toLocaleDateString()}
                            </Text>
                        </Card>
                    </Col>

                    <Col xs={24} md={16}>
                        <Card style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                            <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
                                <UserOutlined style={{ color: '#6c5ce7' }} /> Personal Details
                            </Title>

                            <Row gutter={16}>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
                                        <Input prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} placeholder="Enter your name" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
                                        <Input prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />} placeholder="Enter phone number" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24}>
                                    <Form.Item name="email" label="Email Address">
                                        <Input prefix={<MailOutlined style={{ color: '#bfbfbf' }} />} disabled />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Divider orientation="left">
                                <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#888', fontStyle: 'italic' }}>
                                    <HomeOutlined /> Address Information
                                </span>
                            </Divider>

                            <Row gutter={16}>
                                <Col xs={24}>
                                    <Form.Item name={['address', 'street']} label="Street Address">
                                        <Input placeholder="House No, Building, Area" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={8}>
                                    <Form.Item name={['address', 'city']} label="City">
                                        <Input placeholder="City" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={8}>
                                    <Form.Item name={['address', 'state']} label="State">
                                        <Input placeholder="State" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={8}>
                                    <Form.Item name={['address', 'pincode']} label="Pincode">
                                        <Input placeholder="Pincode" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <div style={{ marginTop: 24, textAlign: 'right' }}>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={loading}
                                    icon={<SaveOutlined />}
                                    style={{
                                        height: 45,
                                        borderRadius: 10,
                                        padding: '0 32px',
                                        background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)',
                                        border: 'none',
                                        boxShadow: '0 4px 15px rgba(108,92,231,0.3)'
                                    }}
                                >
                                    Save Profile Changes
                                </Button>
                            </div>
                        </Card>
                    </Col>
                </Row>
            </Form>
        </div>
    );
};

export default CustomerProfile;
