import { Avatar, Image, Tooltip } from 'antd';
import { getInitials, getAvatarColor, buildImageUrl, formatTime } from '../../utils/helpers';

const MessageBubble = ({ message, currentUserId }) => {
    const isSelf = message.senderId?._id === currentUserId || message.senderId === currentUserId;
    const sender = message.senderId;
    const isRead = message.readBy?.some((r) => r.userId !== currentUserId);
    const isDelivered = message.deliveredTo?.length > 1;

    const bubbleStyle = {
        maxWidth: '75%',
        padding: '10px 14px',
        borderRadius: isSelf ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: isSelf ? 'linear-gradient(135deg, #6c5ce7, #a29bfe)' : '#fff',
        color: isSelf ? '#fff' : '#333',
        boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
        wordBreak: 'break-word',
        position: 'relative',
    };

    if (message.messageType === 'system') {
        return (
            <div style={{ textAlign: 'center', width: '100%', margin: '12px 0' }}>
                <span style={{
                    background: '#eef0f7',
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontSize: 12,
                    color: '#666',
                    fontWeight: 500
                }}>
                    {message.content}
                </span>
            </div>
        );
    }

    const renderContent = () => {
        if (message.messageType === 'image' && message.attachmentUrl) {
            return (
                <Image
                    src={buildImageUrl(message.attachmentUrl)}
                    alt="attachment"
                    style={{ maxWidth: '100%', borderRadius: 10, display: 'block' }}
                    preview
                />
            );
        }
        if (message.messageType === 'file' && message.attachmentUrl) {
            return (
                <a
                    href={buildImageUrl(message.attachmentUrl)}
                    target="_blank" rel="noreferrer"
                    style={{ color: isSelf ? '#fff' : '#6c5ce7', textDecoration: 'underline' }}
                >
                    📎 {message.attachmentUrl.split('/').pop()}
                </a>
            );
        }
        if (message.messageType === 'audio' && message.attachmentUrl) {
            return (
                <div style={{ padding: '5px 0' }}>
                    <audio controls src={buildImageUrl(message.attachmentUrl)} style={{ height: 32, width: '100%', minWidth: 200 }} />
                </div>
            );
        }
        return <span style={{ fontSize: 14, lineHeight: 1.5 }}>{message.content}</span>;
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: isSelf ? 'row-reverse' : 'row',
            alignItems: 'flex-end',
            gap: 8,
            marginBottom: 6,
        }}>
            {!isSelf && (
                <Avatar
                    size={32}
                    src={buildImageUrl(sender?.profileImage)}
                    style={{ background: getAvatarColor(sender?.name), fontSize: 13, fontWeight: 700, flexShrink: 0 }}
                >
                    {!sender?.profileImage && getInitials(sender?.name)}
                </Avatar>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: isSelf ? 'flex-end' : 'flex-start', maxWidth: '100%' }}>
                <div style={bubbleStyle}>
                    {renderContent()}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2, padding: '0 4px' }}>
                    <span style={{ fontSize: 10, color: '#aaa' }}>{formatTime(message.createdAt)}</span>
                    {isSelf && (
                        <span style={{ fontSize: 11 }}>
                            {isRead ? (
                                <span style={{ color: '#6c5ce7' }}>✓✓</span>
                            ) : isDelivered ? (
                                <span style={{ color: '#aaa' }}>✓✓</span>
                            ) : (
                                <span style={{ color: '#aaa' }}>✓</span>
                            )}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
