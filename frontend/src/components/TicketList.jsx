import React, { useState, useEffect } from 'react';
import { getTickets, updateTicket } from '../api';

const priorityBadge = (p) => `badge badge-${p}`;
const statusBadge = (s) => `badge badge-${s}`;

const TicketList = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ status: '', priority: '', category: '', search: '' });

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
            const response = await getTickets(params);
            setTickets(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTickets(); }, [filters]);

    const handleFilter = (e) => setFilters(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleStatusChange = async (id, newStatus) => {
        await updateTicket(id, { status: newStatus });
        fetchTickets();
    };

    return (
        <div className="card">
            <div className="card-header">
                <span className="card-icon">📋</span>
                <h2 className="card-title">All Tickets</h2>
            </div>

            <div className="filters-bar">
                <input
                    className="form-input"
                    name="search"
                    placeholder="🔍 Search tickets..."
                    value={filters.search}
                    onChange={handleFilter}
                />
                <select className="form-select" name="status" value={filters.status} onChange={handleFilter}>
                    <option value="">All Status</option>
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                </select>
                <select className="form-select" name="priority" value={filters.priority} onChange={handleFilter}>
                    <option value="">All Priority</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                </select>
                <select className="form-select" name="category" value={filters.category} onChange={handleFilter}>
                    <option value="">All Categories</option>
                    <option value="billing">Billing</option>
                    <option value="technical">Technical</option>
                    <option value="account">Account</option>
                    <option value="general">General</option>
                </select>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    <span className="spinner" style={{ width: 24, height: 24 }}></span>
                </div>
            ) : tickets.length === 0 ? (
                <div className="ticket-empty">
                    <span className="empty-icon">🎫</span>
                    No tickets found. Submit your first ticket above!
                </div>
            ) : (
                <div className="tickets-list">
                    {tickets.map(ticket => (
                        <div key={ticket.id} className="ticket-row">
                            <div className="ticket-info">
                                <div className="ticket-title">{ticket.title}</div>
                                <div className="ticket-desc">{ticket.description}</div>
                                <div className="ticket-meta">
                                    <span className="badge badge-category">{ticket.category}</span>
                                    <span className={priorityBadge(ticket.priority)}>{ticket.priority}</span>
                                    <span className={statusBadge(ticket.status)}>{ticket.status.replace('_', ' ')}</span>
                                </div>
                            </div>
                            <div className="ticket-actions">
                                <select
                                    className="status-select"
                                    value={ticket.status}
                                    onChange={e => handleStatusChange(ticket.id, e.target.value)}
                                >
                                    <option value="open">Open</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="closed">Closed</option>
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default TicketList;
