import { useState, useEffect } from 'react';
import { Form, Input, Button, Select, DatePicker, InputNumber, Steps, Card, Row, Col, Space, Divider, Typography, Alert, Empty } from 'antd';
import { CalendarOutlined, ScissorOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { userService, bookingService } from '../../services/authService';
import { formatCurrency } from '../../utils/helpers';
import dayjs from 'dayjs';
import { message } from 'antd';

const { Option } = Select;
const { TextArea } = Input;
const { Title, Text } = Typography;

const BookingForm = () => {
    const { tailorId } = useParams();
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [tailor, setTailor] = useState(null);
    const [selectedServices, setSelectedServices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        if (tailorId) userService.getTailorById(tailorId).then(({ data }) => setTailor(data));
    }, [tailorId]);

    const services = tailor?.profile?.services || [];

    const totalAmount = selectedServices.reduce((sum, name) => {
        const svc = services.find((s) => s.name === name);
        return sum + (svc?.price || 0);
    }, 0);

    const nextStep = async () => {
        try {
            // Validate specific fields based on current step
            if (current === 0) {
                if (selectedServices.length === 0) {
                    message.warning('Please select at least one service');
                    return;
                }
                await form.validateFields(['bookingDate', 'preferredTime', 'deliveryDate']);
            } else if (current === 1) {
                await form.validateFields(['measurements']);
            }
            setCurrent(current + 1);
        } catch (error) {
            console.error('Validation Failed:', error);
        }
    };

    const prevStep = () => setCurrent(current - 1);

    const steps = [
        {
            title: 'Services',
            content: (
                <>
                    <Title level={5}>Select Services</Title>
                    <div style={{ marginBottom: 24 }}>
                        {services.length === 0 ? (
                            <Card style={{ textAlign: 'center', padding: '40px 0', border: '1px dashed #d9d9d9', borderRadius: 12 }}>
                                <Empty description={<Text type="secondary">This tailor hasn't listed any services yet.</Text>} />
                            </Card>
                        ) : (
                            <Form.Item label="Choose Services" required help="Select one or more services to book">
                                <Select
                                    mode="multiple"
                                    placeholder="Click to select services (e.g. Kurta, Suit, etc.)"
                                    style={{ width: '100%', minHeight: 45 }}
                                    size="large"
                                    value={selectedServices}
                                    onChange={setSelectedServices}
                                    optionLabelProp="label"
                                    showSearch
                                    filterOption={(input, option) =>
                                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase()) ||
                                        (option?.value ?? '').toLowerCase().includes(input.toLowerCase())
                                    }
                                >
                                    {/* Group services by category if available */}
                                    {Object.entries(
                                        services.reduce((acc, svc) => {
                                            const cat = svc.category || 'Other Services';
                                            if (!acc[cat]) acc[cat] = [];
                                            acc[cat].push(svc);
                                            return acc;
                                        }, {})
                                    ).map(([category, catServices]) => (
                                        <Select.OptGroup key={category} label={category}>
                                            {catServices.map(s => (
                                                <Option key={s.name} value={s.name} label={s.name}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <div>
                                                            <div style={{ fontWeight: 600 }}>{s.name}</div>
                                                            <div style={{ fontSize: 12, color: '#888' }}>{s.description}</div>
                                                        </div>
                                                        <div style={{ textAlign: 'right' }}>
                                                            <div style={{ color: '#6c5ce7', fontWeight: 700 }}>{formatCurrency(s.price)}</div>
                                                            <div style={{ fontSize: 11, color: '#aaa' }}>~{s.duration} days</div>
                                                        </div>
                                                    </div>
                                                </Option>
                                            ))}
                                        </Select.OptGroup>
                                    ))}
                                </Select>
                            </Form.Item>
                        )}
                    </div>
                    <Form.Item name="bookingDate" label="Preferred Booking Date" rules={[{ required: true, message: 'Select a date' }]}>
                        <DatePicker style={{ width: '100%', borderRadius: 10 }} disabledDate={(d) => d.isBefore(dayjs())} />
                    </Form.Item>
                    <Form.Item name="preferredTime" label="Preferred Time Slot">
                        <Select placeholder="Select time slot" style={{ borderRadius: 10 }}>
                            {['Morning (9am-12pm)', 'Afternoon (12pm-4pm)', 'Evening (4pm-7pm)'].map((t) => (
                                <Option key={t} value={t}>{t}</Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="deliveryDate" label="Expected Delivery Date">
                        <DatePicker style={{ width: '100%', borderRadius: 10 }} disabledDate={(d) => d.isBefore(dayjs())} />
                    </Form.Item>
                </>
            ),
        },
        {
            title: 'Measurements',
            content: (
                <>
                    <Title level={5}><ScissorOutlined /> Body Measurements (in inches)</Title>
                    <Row gutter={16}>
                        {[['chest', 'Chest'], ['waist', 'Waist'], ['hips', 'Hips'], ['length', 'Length'], ['shoulder', 'Shoulder']].map(([name, label]) => (
                            <Col xs={12} sm={8} key={name}>
                                <Form.Item name={['measurements', name]} label={label}>
                                    <InputNumber min={10} max={80} placeholder="—" style={{ width: '100%' }} />
                                </Form.Item>
                            </Col>
                        ))}
                    </Row>
                    <Form.Item name={['measurements', 'notes']} label="Measurement Notes">
                        <TextArea rows={2} placeholder="Any special measurement notes..." style={{ borderRadius: 10 }} />
                    </Form.Item>
                </>
            ),
        },
        {
            title: 'Fabric & Instructions',
            content: (
                <>
                    <Form.Item name={['fabric', 'providedBy']} label="Fabric Provided By" initialValue="customer">
                        <Select style={{ borderRadius: 10 }}>
                            <Option value="customer">I will provide the fabric</Option>
                            <Option value="tailor">Tailor to provide fabric</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name={['fabric', 'details']} label="Fabric Details">
                        <TextArea rows={2} placeholder="Fabric color, type, weight..." style={{ borderRadius: 10 }} />
                    </Form.Item>
                    <Form.Item name="specialInstructions" label="Special Instructions">
                        <TextArea rows={3} placeholder="Design preferences, references, special requirements..." style={{ borderRadius: 10 }} />
                    </Form.Item>
                    <Divider />
                    <Card style={{ background: '#f0edff', border: 'none', borderRadius: 12 }}>
                        <Title level={5} style={{ margin: 0, marginBottom: 12 }}>Order Summary</Title>
                        {selectedServices.map((name) => {
                            const s = services.find((sv) => sv.name === name);
                            return <div key={name} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                <span>{name}</span><span style={{ fontWeight: 600 }}>{formatCurrency(s?.price)}</span>
                            </div>;
                        })}
                        <Divider style={{ margin: '10px 0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 700 }}>
                            <span>Total</span><span style={{ color: '#6c5ce7' }}>{formatCurrency(totalAmount)}</span>
                        </div>
                    </Card>
                </>
            ),
        },
    ];

    return (
        <div style={{ maxWidth: 720, margin: '0 auto', padding: 24 }}>
            <Card style={{ borderRadius: 20, boxShadow: '0 4px 24px rgba(108,92,231,0.1)' }}>
                <div style={{ marginBottom: 28 }}>
                    <Title level={3} style={{ margin: 0 }}><ScissorOutlined /> Book Appointment</Title>
                    {tailor?.user && <Text type="secondary">with {tailor.user.name}</Text>}
                </div>
                <Steps current={current} items={steps.map((s) => ({ title: s.title }))} style={{ marginBottom: 28 }} />
                <Form
                    form={form}
                    layout="vertical"
                    preserve={true}
                    scrollToFirstError={true}
                    onFinish={async () => {
                        setLoading(true);
                        try {
                            const values = form.getFieldsValue(true);
                            const payload = {
                                tailorId,
                                services: selectedServices.map((name) => {
                                    const svc = services.find((s) => s.name === name);
                                    return { serviceName: name, price: svc?.price || 0, quantity: 1 };
                                }),
                                totalAmount,
                                bookingDate: values.bookingDate?.toISOString(),
                                preferredTime: values.preferredTime,
                                deliveryDate: values.deliveryDate?.toISOString(),
                                measurements: values.measurements,
                                fabric: values.fabric,
                                specialInstructions: values.specialInstructions,
                            };

                            await bookingService.createBooking(payload);
                            message.success('Booking request sent successfully!');
                            navigate('/customer/bookings');
                        } catch (err) {
                            message.error(err.response?.data?.message || err.message || 'Failed to send request');
                        } finally {
                            setLoading(false);
                        }
                    }}
                >
                    <div style={{ minHeight: 350 }}>
                        {steps[current].content}
                    </div>

                    <div style={{ marginTop: 40, display: 'flex', justifyContent: 'space-between' }}>
                        {current > 0 && (
                            <Button onClick={prevStep} style={{ borderRadius: 10, height: 40, padding: '0 25px' }}>
                                Previous
                            </Button>
                        )}
                        {current < steps.length - 1 ? (
                            <Button
                                type="primary"
                                onClick={nextStep}
                                style={{ marginLeft: 'auto', borderRadius: 10, height: 40, padding: '0 30px' }}
                            >
                                Next
                            </Button>
                        ) : (
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                style={{
                                    marginLeft: 'auto',
                                    borderRadius: 10,
                                    height: 40,
                                    padding: '0 30px',
                                    background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)',
                                    border: 'none'
                                }}
                            >
                                Send Booking Request
                            </Button>
                        )}
                    </div>
                </Form>
            </Card>
        </div>
    );
};
export default BookingForm;
