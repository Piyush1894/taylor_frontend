import { useState, useEffect } from 'react';
import { Layout, message } from 'antd';
import { useLocation, useSearchParams } from 'react-router-dom';
import ConversationList from './ConversationList';
import ChatWindow from './ChatWindow';
import { messageService } from '../../services/authService';

const { Sider, Content } = Layout;

const ChatPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [selectedConv, setSelectedConv] = useState(null);
    const tailorId = searchParams.get('tailorId');
    const conversationId = searchParams.get('conversationId');

    useEffect(() => {
        const initChat = async () => {
            if (tailorId) {
                try {
                    const { data } = await messageService.getOrCreateConversation(tailorId);
                    setSelectedConv(data.conversation);
                    setSearchParams({ conversationId: data.conversation._id });
                } catch (err) {
                    message.error('Failed to start chat');
                }
            } else if (conversationId) {
                // If we have conversationId but not the object, we'll let ChatWindow handle fetching messages
                // but we need the conversation object for the header. 
                // For simplicity, we can fetch all and find it, or add a service to get dev by ID.
                // Let's just set it as a shell object for now, or fetch list.
                try {
                    const { data } = await messageService.getConversations();
                    const found = data.conversations.find(c => c._id === conversationId);
                    if (found) setSelectedConv(found);
                } catch { }
            }
        };
        initChat();
    }, [tailorId, conversationId]);

    const handleSelect = (conv) => {
        setSelectedConv(conv);
        setSearchParams({ conversationId: conv._id });
    };

    return (
        <Layout style={{ height: 'calc(100vh - 112px)', background: '#fff', borderRadius: 16, overflow: 'hidden' }}>
            <Sider
                width={320}
                theme="light"
                breakpoint="lg"
                collapsedWidth="0"
                style={{ borderRight: '1px solid #f0f0f0', display: (!selectedConv || window.innerWidth > 768) ? 'block' : 'none' }}
            >
                <ConversationList selectedId={selectedConv?._id} onSelect={handleSelect} />
            </Sider>
            <Content style={{
                height: '100%',
                display: (selectedConv || window.innerWidth > 768) ? 'block' : 'none'
            }}>
                {selectedConv ? (
                    <ChatWindow
                        conversation={selectedConv}
                        onBack={() => setSelectedConv(null)}
                    />
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#aaa' }}>
                        <div style={{ fontSize: 48, marginBottom: 16 }}>💬</div>
                        <div>Select a conversation to start chatting</div>
                    </div>
                )}
            </Content>
        </Layout>
    );
};

export default ChatPage;
