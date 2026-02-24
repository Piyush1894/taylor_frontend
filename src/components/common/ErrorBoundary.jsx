import { Component } from 'react';
import { Button, Result } from 'antd';

class ErrorBoundary extends Component {
    state = { hasError: false, error: null };

    static getDerivedStateFromError(error) { return { hasError: true, error }; }

    render() {
        if (this.state.hasError) {
            return (
                <Result
                    status="500"
                    title="Something went wrong"
                    subTitle={this.state.error?.message || 'An unexpected error occurred.'}
                    extra={<Button type="primary" onClick={() => window.location.reload()}>Reload Page</Button>}
                />
            );
        }
        return this.props.children;
    }
}
export default ErrorBoundary;
