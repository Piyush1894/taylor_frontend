import { Card, Typography, Empty } from 'antd';

const { Title } = Typography;

const Reports = () => (
    <div style={{ padding: 24 }}>
        <Title level={2}>System Reports (Admin)</Title>
        <Card style={{ borderRadius: 16 }}>
            <Empty description="Platform-wide analytics and financial reports" />
        </Card>
    </div>
);

export default Reports;
