import { useState, useEffect } from 'react';
import { Calendar, Badge, Card, Typography, Modal, TimePicker, Checkbox, Space, Button, message } from 'antd';
import dayjs from 'dayjs';
import { tailorService } from '../../services/authService';

const { Title, Text } = Typography;

const AvailabilityCalendar = () => {
    const [availability, setAvailability] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        // Fetch existing availability
        tailorService.getOwnProfile()
            .then(({ data }) => {
                // Assuming availability is stored as an object for simplicity in this component
                // but we might need to transform it from the backend array
                const backendAvail = data.tailorProfile?.availability || [];
                const availMap = {};
                // If the backend uses day names, we map them. 
                // But the component uses YYYY-MM-DD. 
                // Let's assume the component wants to use the data as is for now.
                setAvailability(data.tailorProfile?.availabilityData || {});
            })
            .catch(() => message.error('Failed to load availability'))
            .finally(() => setLoading(false));
    }, []);

    const dateCellRender = (value) => {
        const dateStr = value.format('YYYY-MM-DD');
        const dayAvailability = availability[dateStr];

        if (!dayAvailability || dayAvailability.isOff) {
            return (
                <ul className="events">
                    <li><Badge status="error" text="Off" /></li>
                </ul>
            );
        }

        return (
            <ul className="events">
                <li><Badge status="success" text={`${dayAvailability.from} - ${dayAvailability.to}`} /></li>
            </ul>
        );
    };

    const handleSelect = (date) => {
        setSelectedDate(date);
        setModalVisible(true);
    };

    const saveAvailability = async (values) => {
        const dateStr = selectedDate.format('YYYY-MM-DD');
        const newAvail = { ...availability, [dateStr]: values };

        try {
            // Store as availabilityData in profile to match frontend logic
            await tailorService.updateProfile({ availabilityData: newAvail });
            setAvailability(newAvail);
            message.success('Availability updated!');
            setModalVisible(false);
        } catch {
            message.error('Save failed');
        }
    };

    return (
        <div style={{ padding: 24 }}>
            <Title level={2}>Availability Calendar</Title>
            <Card style={{ borderRadius: 16, overflow: 'hidden' }}>
                <Calendar
                    dateCellRender={dateCellRender}
                    onSelect={handleSelect}
                    style={{ padding: 20 }}
                />
            </Card>

            <Modal
                title={`Set Availability: ${selectedDate?.format('MMM DD, YYYY')}`}
                open={modalVisible}
                onCancel={() => setModalVisible(false)}
                footer={null}
            >
                <div style={{ padding: '20px 0' }}>
                    <Space direction="vertical" style={{ width: '100%' }} size={24}>
                        <Checkbox
                            checked={availability[selectedDate?.format('YYYY-MM-DD')]?.isOff}
                            onChange={(e) => saveAvailability({ ...availability[selectedDate?.format('YYYY-MM-DD')], isOff: e.target.checked })}
                        >
                            <Text strong>Mark as Day Off</Text>
                        </Checkbox>

                        {!availability[selectedDate?.format('YYYY-MM-DD')]?.isOff && (
                            <div>
                                <Text block style={{ marginBottom: 12 }}>Working Hours:</Text>
                                <Space>
                                    <TimePicker
                                        format="HH:mm"
                                        defaultValue={dayjs(availability[selectedDate?.format('YYYY-MM-DD')]?.from || '09:00', 'HH:mm')}
                                        onChange={(time, str) => saveAvailability({ ...availability[selectedDate?.format('YYYY-MM-DD')], from: str })}
                                    />
                                    <Text>-</Text>
                                    <TimePicker
                                        format="HH:mm"
                                        defaultValue={dayjs(availability[selectedDate?.format('YYYY-MM-DD')]?.to || '18:00', 'HH:mm')}
                                        onChange={(time, str) => saveAvailability({ ...availability[selectedDate?.format('YYYY-MM-DD')], to: str })}
                                    />
                                </Space>
                            </div>
                        )}
                    </Space>
                </div>
            </Modal>

            <style>{`
                .events { list-style: none; margin: 0; padding: 0; }
                .events li { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
                .ant-picker-calendar-date-content { height: 80px !important; }
            `}</style>
        </div>
    );
};

export default AvailabilityCalendar;
