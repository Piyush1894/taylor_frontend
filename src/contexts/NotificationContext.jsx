import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notification } from 'antd';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';
import { notificationService } from '../services/authService';
import { SOCKET_EVENTS } from '../utils/constants';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = useCallback(async () => {
        if (!user) return;
        try {
            const { data } = await notificationService.getNotifications();
            setNotifications(data.notifications);
            setUnreadCount(data.unreadCount);
        } catch { }
    }, [user]);

    useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

    useEffect(() => {
        if (!socket) return;
        const handleNotification = ({ notification: notif }) => {
            setNotifications((prev) => [notif, ...prev]);
            setUnreadCount((c) => c + 1);
            notification.info({
                message: notif.title,
                description: notif.message,
                placement: 'topRight',
                duration: 5,
            });
        };
        socket.on(SOCKET_EVENTS.BOOKING_NOTIFICATION, handleNotification);
        return () => socket.off(SOCKET_EVENTS.BOOKING_NOTIFICATION, handleNotification);
    }, [socket]);

    const markRead = useCallback(async (id) => {
        await notificationService.markRead(id);
        setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
        setUnreadCount((c) => Math.max(0, c - 1));
    }, []);

    const markAllRead = useCallback(async () => {
        await notificationService.markAllRead();
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
    }, []);

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, fetchNotifications, markRead, markAllRead }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => useContext(NotificationContext);
