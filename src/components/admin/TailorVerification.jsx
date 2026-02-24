import { Card, Typography, Empty } from 'antd';

const { Title } = Typography;

const TailorVerification = () => (
    <div style={{ padding: 24 }}>
        <Title level={2}>Tailor Verification (Admin)</Title>
        <Card style={{ borderRadius: 16 }}>
            <Empty description="Verify new tailor registrations and documents" />
        </Card>
    </div>
);

export default TailorVerification;
