import { Result, Button } from 'antd';
import { RocketOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const ComingSoon = ({ title = 'Coming Soon', subtitle = 'We are working hard to bring this feature to you.' }) => {
    const navigate = useNavigate();

    return (
        <div style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 20px',
            background: '#fff',
            borderRadius: 16,
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
        }}>
            <Result
                icon={<RocketOutlined style={{ fontSize: 72, color: '#6c5ce7' }} />}
                title={<span style={{ fontSize: 32, fontWeight: 800, background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{title}</span>}
                subTitle={subtitle}
                extra={
                    <Button
                        type="primary"
                        size="large"
                        onClick={() => navigate('/')}
                        style={{
                            borderRadius: 10,
                            height: 45,
                            padding: '0 30px',
                            background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)',
                            border: 'none',
                            boxShadow: '0 4px 15px rgba(108,92,231,0.3)'
                        }}
                    >
                        Back to Home
                    </Button>
                }
            />
        </div>
    );
};

export default ComingSoon;
