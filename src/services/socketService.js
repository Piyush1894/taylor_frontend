import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';

let socket = null;

export const socketService = {
    connect: (token) => {
        if (socket?.connected) return socket;
        socket = io(SOCKET_URL, {
            auth: { token },
              withCredentials: true,

            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 2000,
        });
        return socket;
    },

    disconnect: () => {
        if (socket) { socket.disconnect(); socket = null; }
    },

    getSocket: () => socket,

    emit: (event, data) => socket?.emit(event, data),

    on: (event, callback) => { socket?.on(event, callback); return () => socket?.off(event, callback); },

    off: (event, callback) => socket?.off(event, callback),

    joinConversation: (conversationId) => socket?.emit('join_conversation', { conversationId }),
    leaveConversation: (conversationId) => socket?.emit('leave_conversation', { conversationId }),

    sendMessage: (data) => socket?.emit('send_message', data),
    typingStart: (conversationId) => socket?.emit('typing_start', { conversationId }),
    typingStop: (conversationId) => socket?.emit('typing_stop', { conversationId }),
    markRead: (messageId, conversationId) => socket?.emit('message_read', { messageId, conversationId }),

    initiateCall: (data) => socket?.emit('call_initiate', data),
    acceptCall: (data) => socket?.emit('call_accept', data),
    rejectCall: (data) => socket?.emit('call_reject', data),
    endCall: (data) => socket?.emit('call_end', data),
};

export default socketService;
