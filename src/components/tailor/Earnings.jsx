import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, Table, Tag, DatePicker, message } from 'antd';
import { Line } from '@ant-design/plots';
import { DollarOutlined, RiseOutlined, ArrowUpOutlined, ShoppingCartOutlined, HistoryOutlined } from '@ant-design/icons';
import { bookingService } from '../../services/authService';
import { formatCurrency, formatDateTime } from '../../utils/helpers';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const Earnings = () => {
    const [data, setData] = useState({ stats: {}, history: [], chartData: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // In real app, we would have a specific earnings service
        // For now, calculating from bookings
        bookingService.getTailorBookings()
            .then(({ data: bookings }) => {
                const completed = bookings.filter(b => b.status === 'completed');
                const totalEarnings = completed.reduce((sum, b) => sum + b.totalPrice, 0);
                const pendingEarnings = bookings.filter(b => b.status !== 'completed' && b.status !== 'cancelled')
                    .reduce((sum, b) => sum + b.totalPrice, 0);

                // Dummy chart data based on completed bookings
                const chart = completed.map(b => ({
                    date: formatDateTime(b.updatedAt, 'YYYY-MM-DD'),
                    value: b.totalPrice
                })).sort((a, b) => a.date.localeCompare(b.date));

                setData({
                    stats: { totalEarnings, pendingEarnings, count: completed.length },
                    history: completed,
                    chartData: chart.length > 0 ? chart : [{ date: '2024-01-01', value: 0 }]
                });
            })
            .catch(() => message.error('Failed to load earnings'))
            .finally(() => setLoading(false));
    }, []);

    const config = {
        data: data.chartData,
        xField: 'date',
        yField: 'value',
        smooth: true,
        point: { size: 5, shape: 'diamond' },
        color: '#6c5ce7',
        area: { style: { fill: 'l(270) 0:#ffffff 0.5:#a29bfe 1:#6c5ce7' } }
    };

    return (
        <div style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Title level={2}>Earnings Report</Title>
                <RangePicker style={{ borderRadius: 8 }} />
            </div>

            <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={8}>
                    <Card style={{ borderRadius: 16, borderLeft: '6px solid #6c5ce7' }}>
                        <Statistic
                            title="Total Earnings"
                            value={data.stats.totalEarnings}
                            precision={2}
                            prefix={<DollarOutlined />}
                            suffix={<Tag color="green" icon={<ArrowUpOutlined />}>+12%</Tag>}
                            valueStyle={{ color: '#6c5ce7', fontWeight: 800 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ borderRadius: 16 }}>
                        <Statistic
                            title="Pending Payouts"
                            value={data.stats.pendingEarnings}
                            precision={2}
                            prefix={<HistoryOutlined />}
                            valueStyle={{ color: '#fdcb6e', fontWeight: 700 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ borderRadius: 16 }}>
                        <Statistic
                            title="Completed Orders"
                            value={data.stats.count}
                            prefix={<ShoppingCartOutlined />}
                            valueStyle={{ fontWeight: 700 }}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={24}>
                <Col xs={24} lg={16}>
                    <Card title="Revenue Growth" style={{ borderRadius: 16, height: 450 }}>
                        <Line {...config} style={{ height: 350 }} />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title="Recent Transactions" style={{ borderRadius: 16, height: 450 }}>
                        <Table
                            dataSource={data.history.slice(0, 5)}
                            pagination={false}
                            rowKey="_id"
                            columns={[
                                { title: 'Date', dataIndex: 'updatedAt', render: (d) => formatDateTime(d, 'MMM DD') },
                                { title: 'Amount', dataIndex: 'totalPrice', render: (p) => <Text strong>{formatCurrency(p)}</Text> }
                            ]}
                        />
                        <Button block type="link" style={{ marginTop: 16 }}>View All Transactions</Button>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Earnings;
