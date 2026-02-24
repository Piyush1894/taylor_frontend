import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import socketService from '../services/socketService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('tailor_user');
        return saved ? JSON.parse(saved) : null;
    });
    const [token, setToken] = useState(() => localStorage.getItem('tailor_token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verify = async () => {
            if (token) {
                try {
                    const { data } = await authService.verify();
                    setUser(data.user);
                    localStorage.setItem('tailor_user', JSON.stringify(data.user));
                    socketService.connect(token);
                } catch {
                    logout();
                }
            }
            setLoading(false);
        };
        verify();
    }, []);

    const login = useCallback(async (credentials) => {
        const { data } = await authService.login(credentials);
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('tailor_token', data.token);
        localStorage.setItem('tailor_user', JSON.stringify(data.user));
        socketService.connect(data.token);
        return data;
    }, []);

    const register = useCallback(async (formData) => {
        const { data } = await authService.register(formData);
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('tailor_token', data.token);
        localStorage.setItem('tailor_user', JSON.stringify(data.user));
        socketService.connect(data.token);
        return data;
    }, []);

    const logout = useCallback(async () => {
        try { await authService.logout(); } catch { }
        socketService.disconnect();
        setUser(null);
        setToken(null);
        localStorage.removeItem('tailor_token');
        localStorage.removeItem('tailor_user');
    }, []);

    const updateUser = useCallback((updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem('tailor_user', JSON.stringify(updatedUser));
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
