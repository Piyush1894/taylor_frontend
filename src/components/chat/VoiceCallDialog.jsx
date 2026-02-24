import { useState, useEffect } from 'react';
import { Modal, Avatar, Button, Space, Typography } from 'antd';
import { PhoneOutlined, VideoCameraOutlined, AudioMutedOutlined, AudioOutlined } from '@ant-design/icons';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';
import { getInitials, getAvatarColor, buildImageUrl } from '../../utils/helpers';
import { SOCKET_EVENTS } from '../../utils/constants';

const { Title, Text } = Typography;

const VoiceCallDialog = ({ callType, targetUser, conversationId, onClose }) => {
    const { socketService } = useSocket();
    const { user } = useAuth();
    const [status, setStatus] = useState('calling'); // calling | connected | ended
    const [muted, setMuted] = useState(false);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        socketService.initiateCall({
            targetUserId: targetUser?._id,
            conversationId,
            callType,
        });

        const cleanup = socketService.on(SOCKET_EVENTS.CALL_ANSWERED, () => setStatus('connected'));
        const cleanup2 = socketService.on(SOCKET_EVENTS.CALL_REJECTED, () => { setStatus('ended'); setTimeout(onClose, 1500); });
        const cleanup3 = socketService.on(SOCKET_EVENTS.CALL_ENDED, () => { setStatus('ended'); setTimeout(onClose, 1500); });

        return () => { cleanup?.(); cleanup2?.(); cleanup3?.(); };
    }, []);

    useEffect(() => {
        if (status !== 'connected') return;
        const timer = setInterval(() => setDuration((d) => d + 1), 1000);
        return () => clearInterval(timer);
    }, [status]);

    const handleEnd = () => {
        socketService.endCall({ targetUserId: targetUser?._id, conversationId });
        setStatus('ended');
        setTimeout(onClose, 800);
    };

    const formatDuration = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    return (
        <Modal
            open
            footer={null}
            closable={false}
            centered
            width={340}
            styles={{ body: { padding: 0 } }}
        >
            <div style={{
                background: 'linear-gradient(135deg, #1a0050, #6c5ce7)',
                borderRadius: 16, padding: '40px 24px', textAlign: 'center', color: '#fff',
            }}>
                <Avatar
                    size={90} src={buildImageUrl(targetUser?.profileImage)}
                    style={{ background: getAvatarColor(targetUser?.name), fontSize: 32, fontWeight: 700, marginBottom: 16 }}
                >
                    {!targetUser?.profileImage && getInitials(targetUser?.name)}
                </Avatar>
                <Title level={4} style={{ color: '#fff', margin: 0 }}>{targetUser?.name}</Title>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>
                    {status === 'calling' && (callType === 'video' ? '📹 Video calling...' : '📞 Calling...')}
                    {status === 'connected' && `Connected ${formatDuration(duration)}`}
                    {status === 'ended' && 'Call ended'}
                </Text>

                {/* Animated rings when calling */}
                {status === 'calling' && (
                    <div style={{ margin: '20px 0' }}>
                        {[1, 2, 3].map((i) => (
                            <div key={i} style={{
                                position: 'absolute', borderRadius: '50%',
                                border: '2px solid rgba(255,255,255,0.3)',
                                animation: `ring 2s ease-out ${i * 0.5}s infinite`,
                                width: 90 + i * 30, height: 90 + i * 30,
                                top: `calc(40px + ${90 - (90 + i * 30) / 2}px)`,
                                left: `calc(50% - ${(90 + i * 30) / 2}px)`,
                            }} />
                        ))}
                    </div>
                )}

                <Space style={{ marginTop: 40 }} size={20}>
                    {status === 'connected' && (
                        <Button
                            shape="circle" size="large"
                            icon={muted ? <AudioMutedOutlined /> : <AudioOutlined />}
                            onClick={() => setMuted((m) => !m)}
                            style={{ background: 'rgba(255,255,255,0.2)', borderColor: 'transparent', color: '#fff', width: 54, height: 54 }}
                        />
                    )}
                    <Button
                        shape="circle" size="large"
                        icon={<PhoneOutlined style={{ transform: 'rotate(135deg)' }} />}
                        onClick={handleEnd}
                        danger
                        style={{ width: 60, height: 60, fontSize: 22 }}
                    />
                </Space>
            </div>
            <style>{`
                @keyframes ring { 0% { transform: scale(1); opacity: 0.8; } 100% { transform: scale(1.4); opacity: 0; } }
            `}</style>
        </Modal>
    );
};
export default VoiceCallDialog;
