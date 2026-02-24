import { useState, useEffect } from 'react';
import { Row, Col, Input, Select, Slider, Button, Empty, Pagination, Spin, Space, Tag } from 'antd';
import { SearchOutlined, FilterOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { userService } from '../../services/authService';
import TailorCard from './TailorCard';
import { SPECIALTIES } from '../../utils/constants';

const { Option } = Select;

const TailorList = () => {
    const [tailors, setTailors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({ search: '', specialty: '', minRating: 0, city: '', page: 1, limit: 12 });
    const [total, setTotal] = useState(0);

    const fetchTailors = async () => {
        setLoading(true);
        try {
            const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
            const { data } = await userService.getTailors(params);
            setTailors(data.tailors);
            setTotal(data.count);
        } catch { }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchTailors(); }, [filters.page, filters.specialty, filters.city, filters.minRating]);

    const handleSearch = () => fetchTailors();

    return (
        <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Find Tailors Near You</h2>
                <p style={{ color: '#888', margin: 0 }}>Browse skilled tailors and book your appointment</p>
            </div>

            {/* Filters */}
            <div style={{
                background: '#fff', padding: '20px 24px', borderRadius: 16,
                marginBottom: 24, boxShadow: '0 2px 12px rgba(108,92,231,0.07)',
            }}>
                <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                        <Input
                            prefix={<SearchOutlined />} placeholder="Search tailors..."
                            value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                            onPressEnter={handleSearch}
                            style={{ borderRadius: 10 }}
                        />
                    </Col>
                    <Col xs={24} sm={8} md={5}>
                        <Input
                            prefix={<EnvironmentOutlined style={{ color: '#6c5ce7' }} />}
                            placeholder="City..." value={filters.city}
                            onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                            style={{ borderRadius: 10 }}
                        />
                    </Col>
                    <Col xs={24} sm={8} md={5}>
                        <Select
                            placeholder="Specialty" allowClear style={{ width: '100%' }}
                            onChange={(v) => setFilters((f) => ({ ...f, specialty: v || '', page: 1 }))}
                        >
                            {SPECIALTIES.map((s) => <Option key={s} value={s}>{s}</Option>)}
                        </Select>
                    </Col>
                    <Col xs={24} md={5}>
                        <div>
                            <span style={{ fontSize: 12, color: '#888' }}>Min Rating: {filters.minRating}★</span>
                            <Slider min={0} max={5} step={0.5} value={filters.minRating}
                                onChange={(v) => setFilters((f) => ({ ...f, minRating: v, page: 1 }))}
                                trackStyle={{ background: '#6c5ce7' }} handleStyle={{ borderColor: '#6c5ce7' }}
                            />
                        </div>
                    </Col>
                    <Col xs={24} md={3}>
                        <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} block style={{ borderRadius: 10 }}>
                            Search
                        </Button>
                    </Col>
                </Row>
            </div>

            {/* Active Filter Tags */}
            {(filters.specialty || filters.city || filters.minRating > 0) && (
                <Space style={{ marginBottom: 16 }}>
                    {filters.specialty && <Tag closable onClose={() => setFilters((f) => ({ ...f, specialty: '' }))} color="purple">{filters.specialty}</Tag>}
                    {filters.city && <Tag closable onClose={() => setFilters((f) => ({ ...f, city: '' }))} color="blue">{filters.city}</Tag>}
                    {filters.minRating > 0 && <Tag closable onClose={() => setFilters((f) => ({ ...f, minRating: 0 }))} color="gold">{filters.minRating}★+</Tag>}
                </Space>
            )}

            {/* Results */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: 64 }}><Spin size="large" /></div>
            ) : tailors.length === 0 ? (
                <Empty description="No tailors found. Try adjusting filters." style={{ padding: 64 }} />
            ) : (
                <>
                    <div style={{ marginBottom: 12, color: '#888', fontSize: 14 }}>
                        Showing {tailors.length} of {total} tailors
                    </div>
                    <Row gutter={[24, 24]}>
                        {tailors.map((t) => <Col key={t._id} xs={24} sm={12} md={8} lg={6}><TailorCard tailor={t} /></Col>)}
                    </Row>
                    <div style={{ textAlign: 'center', marginTop: 32 }}>
                        <Pagination
                            current={filters.page} total={total} pageSize={filters.limit}
                            onChange={(page) => setFilters((f) => ({ ...f, page }))} showSizeChanger={false}
                        />
                    </div>
                </>
            )}
        </div>
    );
};
export default TailorList;
