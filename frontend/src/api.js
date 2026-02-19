import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

export const getTickets = (params) => api.get('/tickets/', { params });
export const createTicket = (data) => api.post('/tickets/', data);
export const updateTicket = (id, data) => api.patch(`/tickets/${id}/`, data);
export const classifyTicket = (description) => api.post('/tickets/classify/', { description });
export const getStats = () => api.get('/tickets/stats/');

export default api;
