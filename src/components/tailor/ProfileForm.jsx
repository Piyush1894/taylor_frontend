import { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Row, Col, Select, InputNumber, Upload, message, Typography, Space, Divider } from 'antd';
import { UserOutlined, ShopOutlined, PhoneOutlined, UploadOutlined, SaveOutlined } from '@ant-design/icons';
import { userService, tailorService } from '../../services/authService';
import { SPECIALTIES } from '../../utils/constants';
import { buildImageUrl, formatCurrency } from '../../utils/helpers';

const { Title, Text } = Typography;
const { TextArea } = Input;

const ProfileForm = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [imageUrl, setImageUrl] = useState(null);

    useEffect(() => {
        tailorService.getOwnProfile()
            .then(({ data }) => {
                const { user, tailorProfile } = data;
                form.setFieldsValue({
                    name: user?.name,
                    email: user?.email,
                    phone: user?.phone,
                    shopName: tailorProfile?.shopName,
                    bio: tailorProfile?.bio,
                    experience: tailorProfile?.experience,
                    specialties: tailorProfile?.specialties,
                    city: user?.address?.city,
                    street: user?.address?.street,
                    services: tailorProfile?.services || [],
                });
                setImageUrl(user?.profileImage);
            })
            .catch(() => message.error('Failed to load profile'))
            .finally(() => setLoading(false));
    }, [form]);

    const onFinish = async (values) => {
        setSubmitting(true);
        try {
            // Split values into user and tailor profile updates if necessary
            // For now, let's update tailor profile with professional info
            const tailorData = {
                shopName: values.shopName,
                bio: values.bio,
                experience: values.experience,
                specialties: values.specialties,
                services: values.services,
                location: {
                    address: `${values.street}, ${values.city}`,
                    // basic city/street update in user model as well
                }
            };

            const userData = {
                name: values.name,
                phone: values.phone,
                address: {
                    city: values.city,
                    street: values.street
                }
            };

            await Promise.all([
                userService.updateProfile(userData),
                tailorService.updateProfile(tailorData)
            ]);

            message.success('Profile updated successfully!');
        } catch (err) {
            message.error(err.message || 'Update failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleAvatarUpload = async ({ file }) => {
        try {
            const formData = new FormData();
            formData.append('profileImage', file);
            const { data } = await userService.updateProfile(formData);
            setImageUrl(data.user.profileImage);
            message.success('Avatar updated!');
        } catch {
            message.error('Upload failed');
        }
    };

    return (
        <div style={{ padding: 24 }}>
            <Title level={2}>Tailor Profile</Title>
            <Card loading={loading} style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                <Form form={form} layout="vertical" onFinish={onFinish}>
                    <Row gutter={48}>
                        {/* Avatar Section */}
                        <Col xs={24} md={6} style={{ textAlign: 'center', marginBottom: 24 }}>
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                                <Upload
                                    showUploadList={false}
                                    customRequest={handleAvatarUpload}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div style={{
                                        width: 140, height: 140, borderRadius: '50%',
                                        overflow: 'hidden', border: '4px solid #f0edff',
                                        background: '#f9f9f9', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        {imageUrl ? (
                                            <img src={buildImageUrl(imageUrl)} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <UserOutlined style={{ fontSize: 48, color: '#ccc' }} />
                                        )}
                                    </div>
                                    <Button size="small" icon={<UploadOutlined />} style={{ position: 'absolute', bottom: 0, right: 0 }}>Change</Button>
                                </Upload>
                            </div>
                            <div style={{ marginTop: 16 }}>
                                <Text strong block>Profile Picture</Text>
                                <Text type="secondary" style={{ fontSize: 12 }}>Visible to all customers</Text>
                            </div>
                        </Col>

                        {/* Basic Info */}
                        <Col xs={24} md={18}>
                            <Row gutter={16}>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
                                        <Input prefix={<UserOutlined />} placeholder="Your name" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="shopName" label="Shop Name">
                                        <Input prefix={<ShopOutlined />} placeholder="Brand name or shop name" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="email" label="Email" rules={[{ type: 'email' }]}>
                                        <Input disabled />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="phone" label="Phone Number">
                                        <Input prefix={<PhoneOutlined />} placeholder="+1..." />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Divider orientation="left">Professional Details</Divider>

                            <Row gutter={16}>
                                <Col xs={24} sm={8}>
                                    <Form.Item name="experience" label="Years of Experience">
                                        <InputNumber style={{ width: '100%' }} min={0} max={60} />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={16}>
                                    <Form.Item name="specialties" label="Specialties">
                                        <Select mode="multiple" placeholder="Select your areas of expertise">
                                            {SPECIALTIES.map(s => <Select.Option key={s} value={s}>{s}</Select.Option>)}
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item name="bio" label="Professional Biography">
                                <TextArea rows={4} placeholder="Tell customers about your style, background, and commitment to quality..." />
                            </Form.Item>

                            <Divider orientation="left">Services & Pricing</Divider>
                            <Form.List name="services">
                                {(fields, { add, remove }) => (
                                    <>
                                        {fields.map(({ key, name, ...restField }) => (
                                            <Card key={key} size="small" style={{ marginBottom: 16, background: '#f8f9fe', border: '1px solid #e8e8e8' }}>
                                                <Row gutter={16}>
                                                    <Col xs={24} sm={10}>
                                                        <Form.Item
                                                            {...restField}
                                                            name={[name, 'name']}
                                                            rules={[{ required: true, message: 'Service name is required' }]}
                                                        >
                                                            <Input placeholder="Service Name (e.g. Suit Stitching)" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xs={12} sm={6}>
                                                        <Form.Item
                                                            {...restField}
                                                            name={[name, 'price']}
                                                            rules={[{ required: true, message: 'Price is required' }]}
                                                        >
                                                            <InputNumber
                                                                prefix="$"
                                                                style={{ width: '100%' }}
                                                                placeholder="Price"
                                                                min={1}
                                                            />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xs={12} sm={6}>
                                                        <Form.Item
                                                            {...restField}
                                                            name={[name, 'duration']}
                                                            rules={[{ required: true, message: 'Duration is required' }]}
                                                        >
                                                            <InputNumber
                                                                style={{ width: '100%' }}
                                                                placeholder="Days"
                                                                min={1}
                                                                addonAfter="Days"
                                                            />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xs={24} sm={2} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <Button type="text" danger onClick={() => remove(name)}>Remove</Button>
                                                    </Col>
                                                    <Col xs={24}>
                                                        <Form.Item
                                                            {...restField}
                                                            name={[name, 'description']}
                                                            style={{ marginBottom: 0 }}
                                                        >
                                                            <Input placeholder="Short description of what's included..." />
                                                        </Form.Item>
                                                    </Col>
                                                </Row>
                                            </Card>
                                        ))}
                                        <Button type="dashed" onClick={() => add()} block style={{ height: 45, borderRadius: 10, border: '2px dashed #6c5ce7', color: '#6c5ce7' }}>
                                            + Add New Service
                                        </Button>
                                    </>
                                )}
                            </Form.List>

                            <Divider orientation="left">Location</Divider>
                            <Row gutter={16}>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="city" label="City">
                                        <Input placeholder="E.g. Los Angeles" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="street" label="Street Address">
                                        <Input placeholder="Workshop or studio address" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item style={{ marginTop: 32 }}>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    icon={<SaveOutlined />}
                                    loading={submitting}
                                    size="large"
                                    style={{ borderRadius: 10, background: 'linear-gradient(135deg,#6c5ce7,#a29bfe)', height: 50, padding: '0 40px' }}
                                >
                                    Save Profile Changes
                                </Button>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Card>
        </div>
    );
};

export default ProfileForm;
