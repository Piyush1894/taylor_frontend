import api from './api';

export const authService = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    logout: () => api.post('/auth/logout'),
    verify: () => api.get('/auth/verify'),
};

export const userService = {
    getProfile: () => api.get('/users/profile'),
    updateProfile: (data) => api.put('/users/profile', data),
    getTailors: (params) => api.get('/users/tailors', { params }),
    getTailorById: (id) => api.get(`/users/tailors/${id}`),
};

export const tailorService = {
    getOwnProfile: () => api.get('/users/profile'),
    createProfile: (data) => api.post('/tailors/profile', data),
    updateProfile: (data) => api.put('/tailors/profile', data),
    addPortfolio: (data) => api.post('/tailors/portfolio', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    deletePortfolio: (itemId) => api.delete(`/tailors/portfolio/${itemId}`),
    updateAvailability: (data) => api.put('/tailors/availability', data),
    getBookings: (params) => api.get('/tailors/bookings', { params }),
    respondToReview: (reviewId, data) => api.post(`/tailors/reviews/${reviewId}/respond`, data),
};

export const bookingService = {
    createBooking: (data) => api.post('/bookings/request', data),
    respondToBooking: (id, data) => api.put(`/bookings/${id}/respond`, data),
    confirmBooking: (id) => api.put(`/bookings/${id}/confirm`),
    updateStatus: (id, data) => api.put(`/bookings/${id}/status`, data),
    getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
    getBookingById: (id) => api.get(`/bookings/${id}`),
    addReview: (id, data) => api.post(`/bookings/${id}/review`, data),
    getTailorReviews: (tailorId) => api.get(`/bookings/tailor/${tailorId}/reviews`),
};

export const messageService = {
    getConversations: () => api.get('/messages/conversations'),
    getOrCreateConversation: (participantId) => api.post('/messages/conversation', { participantId }),
    getMessages: (conversationId, params) => api.get(`/messages/${conversationId}`, { params }),
    sendMessage: (data) => api.post('/messages/send', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    markAsRead: (messageId) => api.put(`/messages/read/${messageId}`),
    deleteMessage: (messageId) => api.delete(`/messages/${messageId}`),
};

export const notificationService = {
    getNotifications: (params) => api.get('/notifications', { params }),
    markRead: (id) => api.put(`/notifications/${id}/read`),
    markAllRead: () => api.put('/notifications/read-all'),
    deleteNotification: (id) => api.delete(`/notifications/${id}`),
};
