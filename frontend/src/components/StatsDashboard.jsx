import React, { useState, useEffect } from 'react';
import { getStats } from '../api';

const StatsDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await getStats();
                setStats(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
        const iv = setInterval(fetchStats, 30000);
        return () => clearInterval(iv);
    }, []);

    if (loading) return (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
            <span className="spinner" style={{ width: 32, height: 32 }}></span>
            <p style={{ marginTop: 12 }}>Loading analytics...</p>
        </div>
    );

    if (!stats) return null;

    const avgDay = typeof stats.avg_tickets_per_day === 'number'
        ? stats.avg_tickets_per_day.toFixed(1)
        : '0.0';

    return (
        <div>
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">🎫</div>
                    <div className="stat-label">Total Tickets</div>
                    <div className="stat-value">{stats.total_tickets}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">🔓</div>
                    <div className="stat-label">Open Tickets</div>
                    <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.open_tickets}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">📅</div>
                    <div className="stat-label">Avg / Day</div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>{avgDay}</div>
                </div>
            </div>

            <div className="breakdown-section">
                <div className="card">
                    <div className="card-header">
                        <span className="card-icon">⚡</span>
                        <h2 className="card-title">By Priority</h2>
                    </div>
                    <ul className="breakdown-list">
                        {(stats.priority_breakdown || []).map(item => (
                            <li key={item.priority} className="breakdown-item">
                                <span>{item.priority}</span>
                                <span className="breakdown-badge">{item.count}</span>
                            </li>
                        ))}
                        {(stats.priority_breakdown || []).length === 0 && (
                            <li style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 12 }}>No data yet</li>
                        )}
                    </ul>
                </div>

                <div className="card">
                    <div className="card-header">
                        <span className="card-icon">🏷️</span>
                        <h2 className="card-title">By Category</h2>
                    </div>
                    <ul className="breakdown-list">
                        {(stats.category_breakdown || []).map(item => (
                            <li key={item.category} className="breakdown-item">
                                <span>{item.category}</span>
                                <span className="breakdown-badge">{item.count}</span>
                            </li>
                        ))}
                        {(stats.category_breakdown || []).length === 0 && (
                            <li style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 12 }}>No data yet</li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default StatsDashboard;
