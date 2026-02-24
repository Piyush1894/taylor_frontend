import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

const LoadingSpinner = ({ fullScreen = false, size = 'large', tip = 'Loading...' }) => {
    const indicator = <LoadingOutlined style={{ fontSize: fullScreen ? 48 : 32, color: '#6c5ce7' }} spin />;
    if (fullScreen) {
        return (
            <div style={{
                position: 'fixed', inset: 0, display: 'flex', alignItems: 'center',
                justifyContent: 'center', background: 'rgba(255,255,255,0.9)', zIndex: 9999, flexDirection: 'column', gap: 16
            }}>
                <Spin indicator={indicator} size={size} tip={tip} />
                <p style={{ color: '#6c5ce7', fontWeight: 600, marginTop: 8 }}>TailorApp</p>
            </div>
        );
    }
    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 40 }}>
            <Spin indicator={indicator} size={size} />
        </div>
    );
};
export default LoadingSpinner;
