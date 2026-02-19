import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import TicketForm from './components/TicketForm';
import TicketList from './components/TicketList';
import StatsDashboard from './components/StatsDashboard';
import './index.css';

function App() {
  return (
    <Router>
      <div className="app-wrapper">
        <nav className="navbar">
          <div className="navbar-inner">
            <a href="/" className="navbar-brand">
              <div className="brand-icon">🎫</div>
              SupportDesk
            </a>
            <div className="navbar-links">
              <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Tickets
              </NavLink>
              <NavLink to="/stats" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Dashboard
              </NavLink>
            </div>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/stats" element={<StatsPage />} />
          </Routes>
        </main>

        <footer className="footer">
          SupportDesk MVP · Built with Django + React + Gemini AI
        </footer>
      </div>
    </Router>
  );
}

function HomePage() {
  const [refresh, setRefresh] = React.useState(0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Support Tickets</h1>
        <p className="page-subtitle">Submit and manage support requests with AI-powered classification</p>
      </div>

      <TicketForm onTicketCreated={() => setRefresh(r => r + 1)} />
      <TicketList key={refresh} />
    </div>
  );
}

function StatsPage() {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Analytics Dashboard</h1>
        <p className="page-subtitle">Real-time insights from your support tickets</p>
      </div>
      <StatsDashboard />
    </div>
  );
}

export default App;
