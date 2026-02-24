import { useState, useEffect, useCallback } from 'react';
import { List, Avatar, Badge, Input, Empty, Spin, Typography } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { messageService } from '../../services/authService';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { getInitials, getAvatarColor, buildImageUrl, getOtherParticipant, timeAgo, truncateText } from '../../utils/helpers';
import { SOCKET_EVENTS } from '../../utils/constants';

const { Text } = Typography;

const ConversationList = ({ selectedId, onSelect }) => {
    const { user } = useAuth();
    const { socket, isUserOnline } = useSocket();
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');

    const fetchConversations = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await messageService.getConversations();
            setConversations(data.conversations);
        } catch { } finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchConversations(); }, [fetchConversations]);

    useEffect(() => {
        if (!socket) return;
        const handle = () => fetchConversations();
        socket.on(SOCKET_EVENTS.RECEIVE_MESSAGE, handle);
        return () => socket.off(SOCKET_EVENTS.RECEIVE_MESSAGE, handle);
    }, [socket, fetchConversations]);

    const filtered = conversations.filter((c) => {
        const other = getOtherParticipant(c, user?._id);
        return other?.name?.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#fff' }}>
            {/* Header */}
            <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #f0f0f0' }}>
                <h3 style={{ margin: 0, marginBottom: 12, fontWeight: 700, fontSize: 18 }}>Messages</h3>
                <Input
                    prefix={<SearchOutlined style={{ color: '#aaa' }} />}
                    placeholder="Search conversations..."
                    value={search} onChange={(e) => setSearch(e.target.value)}
                    style={{ borderRadius: 20, background: '#f5f5f5', border: 'none' }}
                />
            </div>

            {/* List */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
                {loading ? (
                    <div style={{ padding: 40, textAlign: 'center' }}><Spin /></div>
                ) : filtered.length === 0 ? (
                    <Empty description="No conversations" style={{ padding: 40 }} />
                ) : (
                    filtered.map((conv) => {
                        const other = getOtherParticipant(conv, user?._id);
                        const online = isUserOnline(other?._id);
                        const isSelected = conv._id === selectedId;
                        const isRead = conv.lastMessage?.readBy?.includes(user?._id);
                        const unread = !isRead && conv.lastMessage?.senderId !== user?._id;

                        return (
                            <div
                                key={conv._id}
                                onClick={() => onSelect(conv)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 12,
                                    padding: '14px 16px', cursor: 'pointer',
                                    background: isSelected ? '#f0edff' : 'transparent',
                                    borderLeft: isSelected ? '3px solid #6c5ce7' : '3px solid transparent',
                                    transition: 'all 0.15s',
                                }}
                            >
                                <Badge dot status={online ? 'success' : 'default'} offset={[-4, 36]}>
                                    <Avatar
                                        size={46} src={buildImageUrl(other?.profileImage)}
                                        style={{ background: getAvatarColor(other?.name), fontWeight: 700, flexShrink: 0 }}
                                    >
                                        {!other?.profileImage && getInitials(other?.name)}
                                    </Avatar>
                                </Badge>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: unread ? 700 : 500, fontSize: 14 }}>{other?.name}</span>
                                        {conv.lastMessage?.timestamp && (
                                            <span style={{ fontSize: 11, color: '#aaa' }}>{timeAgo(conv.lastMessage.timestamp)}</span>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                                        <Text type="secondary" style={{ fontSize: 12, fontWeight: unread ? 600 : 400 }} ellipsis>
                                            {truncateText(conv.lastMessage?.content || 'No messages yet', 40)}
                                        </Text>
                                        {unread && (
                                            <span style={{
                                                width: 8, height: 8, borderRadius: '50%', background: '#6c5ce7',
                                                display: 'inline-block', flexShrink: 0, marginLeft: 4,
                                            }} />
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};
export default ConversationList;
