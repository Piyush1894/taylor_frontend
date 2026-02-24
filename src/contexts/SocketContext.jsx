import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useAuth } from './AuthContext';
import socketService from '../services/socketService';
import { SOCKET_EVENTS } from '../utils/constants';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
    const { user, token } = useAuth();
    const [onlineUsers, setOnlineUsers] = useState(new Set());
    const [socket, setSocket] = useState(null);
    const listenersRef = useRef([]);

    useEffect(() => {
        if (token && user) {
            const s = socketService.connect(token);
            setSocket(s);

            const onOnline = ({ userId }) => setOnlineUsers((prev) => new Set([...prev, userId]));
            const onOffline = ({ userId }) => setOnlineUsers((prev) => { const next = new Set(prev); next.delete(userId); return next; });

            s.on(SOCKET_EVENTS.USER_ONLINE, onOnline);
            s.on(SOCKET_EVENTS.USER_OFFLINE, onOffline);

            return () => {
                s.off(SOCKET_EVENTS.USER_ONLINE, onOnline);
                s.off(SOCKET_EVENTS.USER_OFFLINE, onOffline);
            };
        }
    }, [token, user]);

    const isUserOnline = (userId) => onlineUsers.has(userId) || userId === user?._id;

    return (
        <SocketContext.Provider value={{ socket, onlineUsers, isUserOnline, socketService }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    const ctx = useContext(SocketContext);
    if (!ctx) throw new Error('useSocket must be used within SocketProvider');
    return ctx;
};
