import { useState, useEffect } from 'react';
import { Card, Upload, Modal, Typography, Row, Col, Typography as AntTypography, message, Empty, Button, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { tailorService } from '../../services/authService';
import { buildImageUrl } from '../../utils/helpers';

const { Title, Text } = AntTypography;

const PortfolioManager = () => {
    const [portfolio, setPortfolio] = useState([]);
    const [loading, setLoading] = useState(true);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [previewTitle, setPreviewTitle] = useState('');

    const fetchPortfolio = async () => {
        setLoading(true);
        try {
            const { data } = await tailorService.getOwnProfile();
            setPortfolio(data.tailorProfile?.portfolio || []);
        } catch {
            message.error('Failed to load portfolio');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPortfolio(); }, []);

    const handleCancel = () => setPreviewOpen(false);

    const handlePreview = async (imageUrl, description) => {
        setPreviewImage(buildImageUrl(imageUrl));
        setPreviewOpen(true);
        setPreviewTitle(description || 'Gallery View');
    };

    const handleUpload = async ({ file }) => {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('description', 'Portfolio work');

        try {
            message.loading({ content: 'Uploading...', key: 'up' });
            await tailorService.addPortfolio(formData);
            message.success({ content: 'Item added!', key: 'up' });
            fetchPortfolio();
        } catch {
            message.error({ content: 'Upload failed', key: 'up' });
        }
    };

    const handleDelete = async (itemId) => {
        try {
            await tailorService.deletePortfolio(itemId);
            message.success('Item removed');
            fetchPortfolio();
        } catch {
            message.error('Delete failed');
        }
    };

    return (
        <div style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                    <Title level={2} style={{ margin: 0 }}>Portfolio Manager</Title>
                    <Text type="secondary">Manage your gallery of work to attract more customers</Text>
                </div>
                <Upload
                    showUploadList={false}
                    customRequest={handleUpload}
                    accept="image/*"
                >
                    <Button type="primary" icon={<PlusOutlined />} size="large" style={{ borderRadius: 10 }}>Add New Work</Button>
                </Upload>
            </div>

            <Card style={{ borderRadius: 16, minHeight: 400 }}>
                {loading ? (
                    <Row gutter={[20, 20]}>
                        {[1, 2, 3, 4].map(i => <Col xs={12} sm={8} md={6} key={i}><Card.Grid style={{ width: '100%', height: 200, background: '#f5f5f5' }} /></Col>)}
                    </Row>
                ) : portfolio.length === 0 ? (
                    <Empty description="No portfolio items found. Upload your first masterpiece!" style={{ marginTop: 80 }} />
                ) : (
                    <Row gutter={[24, 24]}>
                        {portfolio.map((item) => (
                            <Col xs={12} sm={8} md={6} key={item._id}>
                                <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', height: 240 }}>
                                    <img
                                        src={buildImageUrl(item.imageUrl)}
                                        alt={item.description}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                    <div style={{
                                        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                        background: 'rgba(0,0,0,0.5)', opacity: 0, transition: '0.3s',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16,
                                        cursor: 'default'
                                    }} className="portfolio-overlay">
                                        <Button
                                            shape="circle"
                                            icon={<EyeOutlined />}
                                            onClick={() => handlePreview(item.imageUrl, item.description)}
                                        />
                                        <Popconfirm title="Delete this work?" onConfirm={() => handleDelete(item._id)}>
                                            <Button shape="circle" icon={<DeleteOutlined />} danger />
                                        </Popconfirm>
                                    </div>
                                </div>
                                <div style={{ marginTop: 10, textAlign: 'center', fontWeight: 500 }}>{item.description}</div>
                            </Col>
                        ))}
                    </Row>
                )}
            </Card>

            <Modal open={previewOpen} title={previewTitle} footer={null} onCancel={handleCancel} width={800}>
                <img alt="example" style={{ width: '100%' }} src={previewImage} />
            </Modal>

            <style>{`
                .portfolio-overlay:hover { opacity: 1 !important; }
            `}</style>
        </div>
    );
};

export default PortfolioManager;
