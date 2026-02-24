import { useState, useEffect, useRef, useCallback } from 'react';
import { Input, Button, Upload, Tooltip, Badge, Avatar, Spin, Empty, Popover, message, Divider, Tag, Space, Typography } from 'antd';
import {
    SendOutlined, PaperClipOutlined, PictureOutlined,
    PhoneOutlined, VideoCameraOutlined, SmileOutlined, ArrowLeftOutlined,
    InfoCircleOutlined, AudioOutlined, CloseOutlined, CheckOutlined,
} from '@ant-design/icons';
import { useChat } from '../../hooks/useChat';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import VoiceCallDialog from './VoiceCallDialog';
import { getInitials, getAvatarColor, buildImageUrl, getOtherParticipant } from '../../utils/helpers';
import EmojiPicker from 'emoji-picker-react';

const { Title, Text } = Typography;

const ChatWindow = ({ conversation, onBack }) => {
    const { user } = useAuth();
    const { isUserOnline } = useSocket();
    const { messages, loading, typingUsers, sendMessage, handleTyping } = useChat(conversation?._id);
    const [text, setText] = useState('');
    const [callType, setCallType] = useState(null); // 'audio' | 'video'
    const [showEmoji, setShowEmoji] = useState(false);
    const [showSidebar, setShowSidebar] = useState(true);
    const [bookingDetails, setBookingDetails] = useState(null);
    const [recording, setRecording] = useState(false);
    const bottomRef = useRef(null);
    const typingRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    const otherUser = getOtherParticipant(conversation, user?._id);
    const online = isUserOnline(otherUser?._id);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, typingUsers]);

    useEffect(() => {
        if (conversation?.bookingId) {
            setBookingDetails(conversation.bookingId);
        }
    }, [conversation]);

    const handleSend = useCallback(async () => {
        const trimmed = text.trim();
        if (!trimmed) return;
        setText('');
        handleTyping(false);
        await sendMessage(trimmed);
    }, [text, sendMessage, handleTyping]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
    };

    const handleTextChange = (e) => {
        setText(e.target.value);
        handleTyping(true);
        clearTimeout(typingRef.current);
        typingRef.current = setTimeout(() => handleTyping(false), 2000);
    };

    const handleFileUpload = async (file) => {
        await sendMessage('', file);
        return false;
    };

    const handleEmoji = (emojiData) => {
        setText((t) => t + emojiData.emoji);
        setShowEmoji(false);
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const file = new File([audioBlob], 'voice-note.webm', { type: 'audio/webm' });
                await sendMessage('', file);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setRecording(true);
        } catch (err) {
            message.error('Could not access microphone');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && recording) {
            mediaRecorderRef.current.stop();
            setRecording(false);
        }
    };

    const handleBookingAction = async (action, data = {}) => {
        try {
            const { bookingService } = await import('../../services/authService');
            let res;
            if (action === 'accept' || action === 'reject') {
                res = await bookingService.respondToBooking(bookingDetails._id, { action, ...data });
            } else if (action === 'confirm') {
                res = await bookingService.confirmBooking(bookingDetails._id);
            } else {
                res = await bookingService.updateStatus(bookingDetails._id, { status: action, ...data });
            }
            if (res.data.success) {
                setBookingDetails(res.data.booking);
                message.success(`Booking ${action}ed successfully`);
            }
        } catch (err) {
            message.error(err.message || 'Action failed');
        }
    };

    const typingNames = Object.values(typingUsers);

    return (
        <div style={{ display: 'flex', height: '100%', overflow: 'hidden', background: '#fff' }}>
            {/* Main Chat Area */}
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, background: '#f8f9fe', minWidth: 0 }}>
                {/* Header */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px',
                    background: '#fff', borderBottom: '1px solid #f0f0f0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    zIndex: 1
                }}>
                    {onBack && (
                        <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack} style={{ display: window.innerWidth < 768 ? 'flex' : 'none' }} />
                    )}
                    <Badge dot status={online ? 'success' : 'default'} offset={[-4, 36]}>
                        <Avatar
                            size={42} src={buildImageUrl(otherUser?.profileImage)}
                            style={{ background: getAvatarColor(otherUser?.name), fontWeight: 700 }}
                        >
                            {!otherUser?.profileImage && getInitials(otherUser?.name)}
                        </Avatar>
                    </Badge>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{otherUser?.name}</div>
                        <div style={{ fontSize: 12, color: online ? '#00b894' : '#aaa' }}>
                            {online ? '● Online' : '○ Offline'}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                        <Tooltip title="Booking Details">
                            <Button
                                type="text" icon={<InfoCircleOutlined style={{ color: showSidebar ? '#6c5ce7' : '#888', fontSize: 18 }} />}
                                onClick={() => setShowSidebar(!showSidebar)}
                            />
                        </Tooltip>
                        <Divider type="vertical" />
                        {/* <Tooltip title="Voice Call">
                            <Button
                                type="text" icon={<PhoneOutlined style={{ color: '#6c5ce7', fontSize: 18 }} />}
                                onClick={() => setCallType('audio')}
                            />
                        </Tooltip>
                        <Tooltip title="Video Call">
                            <Button
                                type="text" icon={<VideoCameraOutlined style={{ color: '#6c5ce7', fontSize: 18 }} />}
                                onClick={() => setCallType('video')}
                            />
                        </Tooltip> */}
                    </div>
                </div>

                {/* Messages Area */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><Spin /></div>
                    ) : messages.length === 0 ? (
                        <Empty description="No messages yet. Say hello! 👋" style={{ margin: 'auto' }} />
                    ) : (
                        messages.map((msg) => (
                            <MessageBubble key={msg._id} message={msg} currentUserId={user?._id} />
                        ))
                    )}
                    {typingNames.length > 0 && <TypingIndicator names={typingNames} />}
                    <div ref={bottomRef} />
                </div>

                {/* Input Area */}
                <div style={{
                    padding: '12px 20px', background: '#fff',
                    borderTop: '1px solid #f0f0f0', display: 'flex', gap: 8, alignItems: 'flex-end',
                }}>
                    <Popover
                        content={<EmojiPicker onEmojiClick={handleEmoji} width={300} height={350} />}
                        trigger="click" open={showEmoji} onOpenChange={setShowEmoji}
                        placement="topLeft"
                    >
                        <Button type="text" size="small" icon={<SmileOutlined style={{ fontSize: 20, color: '#888' }} />} />
                    </Popover>

                    <Upload beforeUpload={handleFileUpload} showUploadList={false} accept="image/*">
                        <Button type="text" size="small" icon={<PictureOutlined style={{ fontSize: 20, color: '#888' }} />} />
                    </Upload>

                    <Button
                        type="text" size="small"
                        icon={<AudioOutlined style={{ fontSize: 20, color: recording ? '#ff4d4f' : '#888' }} />}
                        onMouseDown={startRecording}
                        onMouseUp={stopRecording}
                        onTouchStart={startRecording}
                        onTouchEnd={stopRecording}
                        style={{ background: recording ? '#fff1f0' : 'transparent', borderRadius: '50%' }}
                    />

                    <Input.TextArea
                        value={text}
                        onChange={handleTextChange}
                        onKeyDown={handleKeyDown}
                        placeholder="Type a message..."
                        autoSize={{ minRows: 1, maxRows: 4 }}
                        style={{ borderRadius: 20, flex: 1, resize: 'none', border: '1.5px solid #e8e8e8', padding: '8px 16px' }}
                    />
                    <Button
                        type="primary" icon={<SendOutlined />} onClick={handleSend}
                        disabled={!text.trim()}
                        style={{
                            borderRadius: 20, width: 44, height: 44,
                            background: text.trim() ? 'linear-gradient(135deg,#6c5ce7,#a29bfe)' : undefined,
                        }}
                    />
                </div>
            </div>

            {/* Sidebar */}
            {showSidebar && bookingDetails && (
                <div style={{
                    width: 320, background: '#fff', borderLeft: '1px solid #f0f0f0',
                    display: window.innerWidth < 1000 ? 'none' : 'flex',
                    flexDirection: 'column', padding: 20, overflowY: 'auto'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <Title level={4} style={{ margin: 0 }}>Booking Details</Title>
                        <Button type="text" icon={<CloseOutlined />} onClick={() => setShowSidebar(false)} />
                    </div>

                    <div style={{ textAlign: 'center', marginBottom: 24, padding: 20, background: '#f9f9ff', borderRadius: 16 }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>ID: {bookingDetails.bookingId || 'N/A'}</Text>
                        <div style={{ margin: '8px 0' }}>
                            <Tag color={bookingDetails.status === 'pending' ? 'gold' : 'blue'}>
                                {String(bookingDetails.status || 'unknown').toUpperCase().replace('_', ' ')}
                            </Tag>
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 700, color: '#6c5ce7' }}>
                            ${bookingDetails.totalAmount || 0}
                        </div>
                    </div>

                    <Space direction="vertical" size={16} style={{ width: '100%' }}>
                        <div>
                            <Text strong style={{ fontSize: 12, textTransform: 'uppercase', color: '#888' }}>Services</Text>
                            <ul style={{ paddingLeft: 20, margin: '8px 0' }}>
                                {bookingDetails.services?.map((s, i) => (
                                    <li key={i}>{s.serviceName}</li>
                                ))}
                            </ul>
                        </div>

                        <Divider style={{ margin: '8px 0' }} />

                        {user.role === 'tailor' && bookingDetails.status === 'pending' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                <Button type="primary" block icon={<CheckOutlined />} onClick={() => handleBookingAction('accept')}>Accept Request</Button>
                                <Button danger block icon={<CloseOutlined />} onClick={() => handleBookingAction('reject')}>Reject Request</Button>
                            </div>
                        )}

                        {user.role === 'customer' && bookingDetails.status === 'tailor_accepted' && (
                            <Button type="primary" block size="large" onClick={() => handleBookingAction('confirm')}>
                                Confirm & Pay
                            </Button>
                        )}

                        {user.role === 'tailor' && bookingDetails.status === 'customer_confirmed' && (
                            <Button type="primary" block size="large" onClick={() => handleBookingAction('in_progress')}>
                                Start Work
                            </Button>
                        )}

                        {user.role === 'tailor' && bookingDetails.status === 'in_progress' && (
                            <Button type="primary" block size="large" style={{ background: '#00b894' }} onClick={() => handleBookingAction('completed')}>
                                Mark as Completed
                            </Button>
                        )}

                        <Button block onClick={() => window.open(`/bookings/${bookingDetails._id || bookingDetails}`, '_blank')}>
                            Full Details
                        </Button>
                    </Space>
                </div>
            )}

            {/* Call Dialog Overlay */}
            {callType && (
                <VoiceCallDialog
                    callType={callType}
                    targetUser={otherUser}
                    conversationId={conversation?._id}
                    onClose={() => setCallType(null)}
                />
            )}
        </div>
    );
};

export default ChatWindow;
