const TypingIndicator = ({ names }) => {
    if (!names || names.length === 0) return null;
    const label = names.length === 1 ? `${names[0]} is typing` : `${names.join(', ')} are typing`;

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
            <div style={{
                background: '#fff', borderRadius: '18px 18px 18px 4px',
                padding: '10px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                display: 'flex', alignItems: 'center', gap: 6,
            }}>
                <div style={{ display: 'flex', gap: 4 }}>
                    {[0, 1, 2].map((i) => (
                        <span key={i} style={{
                            width: 7, height: 7, borderRadius: '50%', background: '#6c5ce7',
                            display: 'inline-block',
                            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                        }} />
                    ))}
                </div>
                <span style={{ fontSize: 12, color: '#888' }}>{label}</span>
            </div>
            <style>{`
                @keyframes bounce {
                    0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
                    30% { transform: translateY(-6px); opacity: 1; }
                }
            `}</style>
        </div>
    );
};
export default TypingIndicator;
