import { useState, useEffect } from 'react';
import { Table, Tag, Space, Button, Card, Typography, message, Modal, Input, Badge } from 'antd';
import { SearchOutlined, UserDeleteOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { adminService } from '../../services/authService';

const { Title } = Typography;

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Placeholder for admin fetch
        setLoading(false);
    }, []);

    const columns = [
        { title: 'Name', dataIndex: 'name', key: 'name' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Role', dataIndex: 'role', key: 'role', render: (r) => <Tag color={r === 'tailor' ? 'purple' : 'blue'}>{r.toUpperCase()}</Tag> },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <Badge status="success" text="Active" /> },
        { title: 'Joined', dataIndex: 'createdAt', key: 'joined' },
        {
            title: 'Actions', key: 'actions', render: () => (
                <Space>
                    <Button type="link" icon={<CheckCircleOutlined />}>Verify</Button>
                    <Button type="link" danger icon={<UserDeleteOutlined />}>Suspend</Button>
                </Space>
            )
        }
    ];

    return (
        <div style={{ padding: 24 }}>
            <Title level={2}>User Management (Admin)</Title>
            <Card style={{ borderRadius: 16 }}>
                <Table columns={columns} dataSource={[]} locale={{ emptyText: 'Admin dashboard features require separate verification' }} />
            </Card>
        </div>
    );
};

export default UserManagement;
