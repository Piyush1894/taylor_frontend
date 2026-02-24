import { useState, useEffect } from 'react';
import { Modal, Avatar, Button, Space, Typography } from 'antd';
import { PhoneOutlined, CloseOutlined } from '@ant-design/icons';
import { useSocket } from '../../contexts/SocketContext';
import { getInitials, getAvatarColor, buildImageUrl } from '../../utils/helpers';
import { SOCKET_EVENTS } from '../../utils/constants';

const IncomingCallNotification = () => {
    const { socket, socketService } = useSocket();
    const [call, setCall] = useState(null);

    useEffect(() => {
        if (!socket) return;
        const handle = (data) => setCall(data);
        socket.on(SOCKET_EVENTS.INCOMING_CALL, handle);
        return () => socket.off(SOCKET_EVENTS.INCOMING_CALL, handle);
    }, [socket]);

    if (!call) return null;

    const handleAccept = () => {
        socketService.acceptCall({ callerId: call.callerId, conversationId: call.conversationId });
        setCall(null);
    };
    const handleReject = () => {
        socketService.rejectCall({ callerId: call.callerId });
        setCall(null);
    };

    return (
        <Modal open footer={null} closable={false} centered width={320} styles={{ body: { padding: 0 } }}>
            <div style={{ background: 'linear-gradient(135deg,#1a0050,#6c5ce7)', borderRadius: 16, padding: 32, textAlign: 'center', color: '#fff' }}>
                <Avatar size={72} src={buildImageUrl(call.callerImage)}
                    style={{ background: getAvatarColor(call.callerName), fontSize: 24, fontWeight: 700, marginBottom: 12 }}>
                    {!call.callerImage && getInitials(call.callerName)}
                </Avatar>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{call.callerName}</div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 24 }}>
                    Incoming {call.callType === 'video' ? '📹 Video' : '📞 Voice'} Call...
                </div>
                <Space size={20}>
                    <Button shape="circle" icon={<CloseOutlined />} onClick={handleReject} danger style={{ width: 54, height: 54, fontSize: 20 }} />
                    <Button shape="circle" icon={<PhoneOutlined />} onClick={handleAccept}
                        style={{ width: 54, height: 54, fontSize: 20, background: '#00b894', borderColor: '#00b894', color: '#fff' }} />
                </Space>
            </div>
        </Modal>
    );
};
export default IncomingCallNotification;
