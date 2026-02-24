import { useState } from 'react';
import { Layout, Menu, Avatar, Badge, Dropdown, Space, Button, Tooltip } from 'antd';
import {
    BellOutlined, UserOutlined, LogoutOutlined, SettingOutlined,
    MessageOutlined, HomeOutlined, MenuFoldOutlined, MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { getInitials, getAvatarColor, buildImageUrl } from '../../utils/helpers';
import { ROLES } from '../../utils/constants';
import { formatTime } from '../../utils/helpers';

const { Header } = Layout;

const Navbar = ({ collapsed, onToggle, darkMode, onToggleDark }) => {
    const { user, logout } = useAuth();
    const { unreadCount, notifications, markRead, markAllRead } = useNotifications();
    const navigate = useNavigate();

    const notifItems = [
        {
            key: 'header',
            label: (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', minWidth: 280 }}>
                    <strong>Notifications</strong>
                    {unreadCount > 0 && (
                        <Button size="small" type="link" onClick={markAllRead} style={{ color: '#6c5ce7' }}>
                            Mark all read
                        </Button>
                    )}
                </div>
            ),
            disabled: true,
        },
        ...(notifications.slice(0, 5).map((n) => ({
            key: n._id,
            label: (
                <div
                    onClick={() => markRead(n._id)}
                    style={{
                        maxWidth: 280, padding: '6px 0',
                        opacity: n.isRead ? 0.6 : 1,
                        borderLeft: n.isRead ? 'none' : '3px solid #6c5ce7',
                        paddingLeft: n.isRead ? 0 : 8,
                    }}
                >
                    <div style={{ fontWeight: n.isRead ? 400 : 600, fontSize: 13 }}>{n.title}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>{n.message}</div>
                    <div style={{ fontSize: 11, color: '#aaa', marginTop: 2 }}>{formatTime(n.createdAt)}</div>
                </div>
            ),
        }))),
        notifications.length === 0 && { key: 'empty', label: <div style={{ color: '#aaa', textAlign: 'center', padding: 12 }}>No notifications</div>, disabled: true },
        { type: 'divider' },
        { key: 'view-all', label: <div style={{ textAlign: 'center', color: '#6c5ce7' }}>View all notifications</div> },
    ].filter(Boolean);

    const userMenuItems = [
        { key: 'profile', label: 'My Profile', icon: <UserOutlined />, onClick: () => navigate('/profile') },
        { key: 'settings', label: 'Settings', icon: <SettingOutlined /> },
        { type: 'divider' },
        { key: 'logout', label: 'Logout', icon: <LogoutOutlined />, danger: true, onClick: async () => { await logout(); navigate('/login'); } },
    ];

    return (
        <Header style={{
            position: 'sticky', top: 0, zIndex: 100, display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', padding: '0 24px', height: 64,
            background: '#fff', borderBottom: '1px solid #f0f0f0',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <Button
                    type="text" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    onClick={onToggle} style={{ fontSize: 18 }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                        width: 32, height: 32, background: 'linear-gradient(135deg,#6c5ce7,#a29bfe)',
                        borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <span style={{ color: '#fff', fontSize: 16 }}>✂️</span>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 18, color: '#6c5ce7' }}>TailorApp</span>
                </div>
            </div>

            <Space size={8}>
                <Tooltip title="Messages">
                    <Button type="text" icon={<MessageOutlined style={{ fontSize: 18 }} />} onClick={() => navigate('/chat')} />
                </Tooltip>
                <Dropdown menu={{ items: notifItems }} trigger={['click']} placement="bottomRight" arrow>
                    <Badge count={unreadCount} size="small" offset={[-2, 2]}>
                        <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
                    </Badge>
                </Dropdown>
                <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight" arrow>
                    <Space style={{ cursor: 'pointer' }}>
                        <Avatar
                            size={36}
                            src={buildImageUrl(user?.profileImage)}
                            style={{ background: getAvatarColor(user?.name), fontWeight: 700, cursor: 'pointer' }}
                        >
                            {!user?.profileImage && getInitials(user?.name)}
                        </Avatar>
                        <span style={{ fontWeight: 600, fontSize: 14, display: window.innerWidth > 768 ? 'block' : 'none' }}>
                            {user?.name?.split(' ')[0]}
                        </span>
                    </Space>
                </Dropdown>
            </Space>
        </Header>
    );
};
export default Navbar;
