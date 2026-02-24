import { Layout, Menu } from 'antd';
import {
    HomeOutlined, CalendarOutlined, MessageOutlined, UserOutlined,
    ShopOutlined, StarOutlined, BarChartOutlined, TeamOutlined,
    CheckCircleOutlined, ScheduleOutlined, WalletOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ROLES } from '../../utils/constants';

const { Sider } = Layout;

const customerMenu = [
    { key: '/customer', icon: <HomeOutlined />, label: 'Home' },
    { key: '/customer/tailors', icon: <ShopOutlined />, label: 'Find Tailors' },
    { key: '/customer/bookings', icon: <CalendarOutlined />, label: 'My Bookings' },
    { key: '/chat', icon: <MessageOutlined />, label: 'Messages' },
    { key: '/profile', icon: <UserOutlined />, label: 'Profile' },
];

const tailorMenu = [
    { key: '/tailor', icon: <BarChartOutlined />, label: 'Dashboard' },
    { key: '/tailor/bookings', icon: <ScheduleOutlined />, label: 'Booking Requests' },
    { key: '/tailor/orders', icon: <CheckCircleOutlined />, label: 'Orders' },
    { key: '/tailor/portfolio', icon: <StarOutlined />, label: 'Portfolio' },
    { key: '/chat', icon: <MessageOutlined />, label: 'Messages' },
    { key: '/tailor/earnings', icon: <WalletOutlined />, label: 'Earnings' },
    { key: '/profile', icon: <UserOutlined />, label: 'Profile' },
];

const adminMenu = [
    { key: '/admin', icon: <BarChartOutlined />, label: 'Dashboard' },
    { key: '/admin/users', icon: <TeamOutlined />, label: 'Users' },
    { key: '/admin/tailors', icon: <ShopOutlined />, label: 'Tailor Verification' },
    { key: '/admin/reports', icon: <BarChartOutlined />, label: 'Reports' },
];

const Sidebar = ({ collapsed }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = user?.role === ROLES.TAILOR ? tailorMenu : user?.role === ROLES.ADMIN ? adminMenu : customerMenu;
    const selected = menuItems.find((m) => location.pathname.startsWith(m.key))?.key || menuItems[0]?.key;

    return (
        <Sider
            collapsed={collapsed}
            collapsedWidth={72}
            width={220}
            style={{
                height: '100vh', position: 'sticky', top: 0, left: 0,
                background: 'linear-gradient(180deg, #1a0050 0%, #2d1b69 60%, #6c5ce7 100%)',
                boxShadow: '2px 0 12px rgba(108,92,231,0.15)',
            }}
        >
            <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px' }}>
                {!collapsed && (
                    <span style={{ color: '#fff', fontWeight: 800, fontSize: 16, letterSpacing: 1 }}>✂️ TailorApp</span>
                )}
                {collapsed && <span style={{ fontSize: 22 }}>✂️</span>}
            </div>

            <Menu
                mode="inline"
                selectedKeys={[selected]}
                onClick={({ key }) => navigate(key)}
                items={menuItems}
                style={{ background: 'transparent', border: 'none', color: '#e0d6ff' }}
                theme="dark"
            />

            {!collapsed && (
                <div style={{
                    position: 'absolute', bottom: 24, left: 0, right: 0, textAlign: 'center',
                    color: 'rgba(255,255,255,0.4)', fontSize: 11,
                }}>
                    TailorApp v1.0
                </div>
            )}
        </Sider>
    );
};
export default Sidebar;
