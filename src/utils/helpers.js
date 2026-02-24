import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

export const formatTime = (date) => dayjs(date).format('h:mm A');
export const formatDate = (date) => dayjs(date).format('DD MMM YYYY');
export const formatDateTime = (date) => dayjs(date).format('DD MMM YYYY, h:mm A');
export const timeAgo = (date) => dayjs(date).fromNow();

export const getInitials = (name = '') =>
    name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();

export const getAvatarColor = (name = '') => {
    const colors = ['#f56a00', '#7265e6', '#ffbf00', '#00a2ae', '#1890ff', '#52c41a', '#eb2f96'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
};

export const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

export const truncateText = (text, maxLen = 60) =>
    text && text.length > maxLen ? `${text.substring(0, maxLen)}...` : text;

export const isImageFile = (url) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url || '');

export const getFileIcon = (url = '') => {
    if (/\.(pdf)$/i.test(url)) return '📄';
    if (/\.(doc|docx)$/i.test(url)) return '📝';
    return '📎';
};

export const getOtherParticipant = (conversation, currentUserId) =>
    conversation?.participants?.find((p) => p._id !== currentUserId);

export const isOnline = (user) => user?.isOnline;

export const getUnreadCount = (conversation, currentUserId) => {
    if (!conversation?.lastMessage) return 0;
    const readBy = conversation.lastMessage.readBy || [];
    return readBy.includes(currentUserId) ? 0 : 1;
};

export const buildImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${path}`;
};
