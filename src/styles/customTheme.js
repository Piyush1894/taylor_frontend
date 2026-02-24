export const theme = {
    token: {
        colorPrimary: '#6c5ce7',
        colorSuccess: '#00b894',
        colorWarning: '#fdcb6e',
        colorError: '#d63031',
        colorInfo: '#0984e3',
        borderRadius: 10,
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        fontSize: 14,
        colorBgContainer: '#ffffff',
        colorBgLayout: '#f0f2f5',
        boxShadow: '0 2px 12px rgba(108,92,231,0.08)',
        colorPrimaryBg: '#f0edff',
    },
    components: {
        Button: { borderRadius: 8, controlHeight: 40 },
        Input: { borderRadius: 8, controlHeight: 40 },
        Select: { borderRadius: 8 },
        Card: { borderRadius: 12 },
        Table: { borderRadius: 12 },
        Modal: { borderRadius: 16 },
        Menu: { itemBorderRadius: 8 },
    },
};

export const darkTheme = {
    ...theme,
    token: {
        ...theme.token,
        colorBgContainer: '#1a1a2e',
        colorBgLayout: '#16213e',
        colorText: '#e0e0e0',
    },
};
