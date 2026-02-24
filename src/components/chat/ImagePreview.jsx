import { Modal, Image, Typography } from 'antd';

const ImagePreview = ({ open, imageUrl, onClose, title }) => {
    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            width={800}
            centered
            styles={{ body: { padding: 0 } }}
            title={title || "Image Preview"}
        >
            <div style={{ padding: 20, textAlign: 'center', background: '#f5f5f5' }}>
                <Image
                    src={imageUrl}
                    preview={false}
                    style={{ maxHeight: '70vh', maxWidth: '100%', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
            </div>
            {title && (
                <div style={{ padding: '12px 20px', background: '#fff' }}>
                    <Typography.Text type="secondary">{title}</Typography.Text>
                </div>
            )}
        </Modal>
    );
};

export default ImagePreview;
