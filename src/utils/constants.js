export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const ROLES = { CUSTOMER: 'customer', TAILOR: 'tailor', ADMIN: 'admin' };

export const BOOKING_STATUS = {
    PENDING: 'pending',
    TAILOR_ACCEPTED: 'tailor_accepted',
    TAILOR_REJECTED: 'tailor_rejected',
    CUSTOMER_CONFIRMED: 'customer_confirmed',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
};

export const BOOKING_STATUS_LABELS = {
    pending: { label: 'Pending', color: 'gold' },
    tailor_accepted: { label: 'Accepted', color: 'blue' },
    tailor_rejected: { label: 'Rejected', color: 'red' },
    customer_confirmed: { label: 'Confirmed', color: 'cyan' },
    in_progress: { label: 'In Progress', color: 'processing' },
    completed: { label: 'Completed', color: 'green' },
    cancelled: { label: 'Cancelled', color: 'default' },
};

export const SPECIALTIES = [
    'Kurta', 'Suit', 'Sherwani', 'Lehenga', 'Saree Blouse',
    'Salwar Kameez', 'Blazer', 'Trouser', 'Shirt', 'Dress',
    'Wedding Attire', 'Alterations',
];

export const MESSAGE_TYPES = { TEXT: 'text', IMAGE: 'image', FILE: 'file', SYSTEM: 'system', AUDIO: 'audio' };

export const SOCKET_EVENTS = {
    // Client → Server
    JOIN_CONVERSATION: 'join_conversation',
    LEAVE_CONVERSATION: 'leave_conversation',
    SEND_MESSAGE: 'send_message',
    TYPING_START: 'typing_start',
    TYPING_STOP: 'typing_stop',
    MESSAGE_READ: 'message_read',
    CALL_INITIATE: 'call_initiate',
    CALL_ACCEPT: 'call_accept',
    CALL_REJECT: 'call_reject',
    CALL_END: 'call_end',
    // Server → Client
    RECEIVE_MESSAGE: 'receive_message',
    USER_TYPING: 'user_typing',
    USER_ONLINE: 'user_online',
    USER_OFFLINE: 'user_offline',
    MESSAGE_READ_ACK: 'message_read',
    MESSAGE_DELIVERED: 'message_delivered',
    BOOKING_NOTIFICATION: 'booking_notification',
    NEW_BOOKING_REQUEST: 'new_booking_request',
    INCOMING_CALL: 'incoming_call',
    CALL_ANSWERED: 'call_answered',
    CALL_REJECTED: 'call_rejected',
    CALL_ENDED: 'call_ended',
};
