import { useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { messageService } from '../services/authService';
import { SOCKET_EVENTS } from '../utils/constants';
import { useAuth } from '../contexts/AuthContext';

export const useChat = (conversationId) => {
    const { user } = useAuth();
    const { socket, socketService } = useSocket();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [typingUsers, setTypingUsers] = useState({});
    const typingTimeout = useRef(null);

    // Fetch messages
    useEffect(() => {
        if (!conversationId) return;
        setLoading(true);
        messageService.getMessages(conversationId)
            .then(({ data }) => setMessages(data.messages))
            .catch(console.error)
            .finally(() => setLoading(false));

        socketService.joinConversation(conversationId);
        return () => socketService.leaveConversation(conversationId);
    }, [conversationId]);

    // Listen for new messages
    useEffect(() => {
        if (!socket) return;
        const onReceive = ({ message }) => {
            setMessages((prev) => {
                if (prev.find((m) => m._id === message._id)) return prev;
                return [...prev, message];
            });
            if (message.senderId._id !== user?._id) {
                socketService.markRead(message._id, conversationId);
            }
        };
        const onTyping = ({ userId, isTyping, name }) => {
            if (userId === user?._id) return;
            setTypingUsers((prev) => {
                const next = { ...prev };
                if (isTyping) next[userId] = name;
                else delete next[userId];
                return next;
            });
        };
        const onRead = ({ messageId, userId }) => {
            setMessages((prev) =>
                prev.map((m) =>
                    m._id === messageId
                        ? { ...m, readBy: [...(m.readBy || []), { userId }] }
                        : m
                )
            );
        };

        socket.on(SOCKET_EVENTS.RECEIVE_MESSAGE, onReceive);
        socket.on(SOCKET_EVENTS.USER_TYPING, onTyping);
        socket.on(SOCKET_EVENTS.MESSAGE_READ_ACK, onRead);

        return () => {
            socket.off(SOCKET_EVENTS.RECEIVE_MESSAGE, onReceive);
            socket.off(SOCKET_EVENTS.USER_TYPING, onTyping);
            socket.off(SOCKET_EVENTS.MESSAGE_READ_ACK, onRead);
        };
    }, [socket, conversationId, user]);

    const sendMessage = useCallback(async (content, file) => {
        const formData = new FormData();
        formData.append('conversationId', conversationId);
        if (content) formData.append('content', content);
        if (file) { formData.append('attachment', file); formData.append('messageType', file.type.startsWith('image') ? 'image' : 'file'); }
        try {
            const { data } = await messageService.sendMessage(formData);
            setMessages((prev) => prev.find((m) => m._id === data.message._id) ? prev : [...prev, data.message]);
        } catch (err) { console.error(err); }
    }, [conversationId]);

    const handleTyping = useCallback((isTyping) => {
        if (isTyping) {
            socketService.typingStart(conversationId);
            clearTimeout(typingTimeout.current);
            typingTimeout.current = setTimeout(() => socketService.typingStop(conversationId), 2000);
        } else {
            socketService.typingStop(conversationId);
        }
    }, [conversationId]);

    return { messages, loading, typingUsers, sendMessage, handleTyping };
};
