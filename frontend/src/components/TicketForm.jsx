import React, { useState, useEffect, useRef } from 'react';
import { createTicket, classifyTicket } from '../api';

const TicketForm = ({ onTicketCreated }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('general');
    const [priority, setPriority] = useState('medium');
    const [isClassifying, setIsClassifying] = useState(false);
    const [aiSuggested, setAiSuggested] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        // Only classify once per ticket (not on every edit) and only after 30 chars
        if (aiSuggested || description.length < 30) return;

        // 3-second debounce to avoid hammering the API
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(async () => {
            setIsClassifying(true);
            try {
                const response = await classifyTicket(description);
                if (response.data?.suggested_category) {
                    setCategory(response.data.suggested_category);
                    setPriority(response.data.suggested_priority || 'medium');
                    setAiSuggested(true); // lock — no more classify calls for this ticket
                }
            } catch {
                // silent fail — user can still pick manually
            } finally {
                setIsClassifying(false);
            }
        }, 3000);

        return () => clearTimeout(timerRef.current);
    }, [description, aiSuggested]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);
        try {
            await createTicket({ title, description, category, priority });
            setTitle('');
            setDescription('');
            setCategory('general');
            setPriority('medium');
            setAiSuggested(false); // reset for next ticket
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
            if (onTicketCreated) onTicketCreated();
        } catch {
            setError('Failed to submit ticket. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="card">
            <div className="card-header">
                <span className="card-icon">✏️</span>
                <h2 className="card-title">New Support Ticket</h2>
                {aiSuggested && (
                    <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        ✨ AI suggested
                    </span>
                )}
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && (
                <div className="alert" style={{ background: 'rgba(63,185,80,0.1)', border: '1px solid rgba(63,185,80,0.4)', color: '#3fb950', marginBottom: 14 }}>
                    ✅ Ticket submitted successfully!
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label">Title</label>
                    <input
                        className="form-input"
                        type="text"
                        placeholder="Brief title of your issue"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        required
                        maxLength={200}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                        className="form-textarea"
                        placeholder="Describe your issue in detail (30+ characters triggers AI classification)..."
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        required
                    />
                    {isClassifying && (
                        <div className="classify-hint">
                            <span className="spinner"></span> AI is analyzing your description...
                        </div>
                    )}
                    {!isClassifying && !aiSuggested && description.length >= 30 && (
                        <div className="classify-hint" style={{ opacity: 0.6 }}>
                            ⏳ AI suggestion in 3s...
                        </div>
                    )}
                </div>

                <div className="form-row">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Category {aiSuggested && '(AI)'}</label>
                        <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                            <option value="billing">💳 Billing</option>
                            <option value="technical">⚙️ Technical</option>
                            <option value="account">👤 Account</option>
                            <option value="general">📋 General</option>
                        </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Priority {aiSuggested && '(AI)'}</label>
                        <select className="form-select" value={priority} onChange={e => setPriority(e.target.value)}>
                            <option value="low">🟢 Low</option>
                            <option value="medium">🟡 Medium</option>
                            <option value="high">🟠 High</option>
                            <option value="critical">🔴 Critical</option>
                        </select>
                    </div>
                </div>

                <div style={{ marginTop: 20 }}>
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? <><span className="spinner"></span> Submitting...</> : '🚀 Submit Ticket'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TicketForm;
