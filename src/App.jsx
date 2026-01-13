import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { OrganizationProvider, useOrganization } from './context/OrganizationContext';
import OrganizationSwitcher from './components/OrganizationSwitcher';
import EventsPage from './pages/EventsPage';
import UsersPage from './pages/UsersPage';
import ResourcesPage from './pages/ResourcesPage';
import ReportingDashboard from './components/reports/ReportingDashboard';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function AppContent() {
  console.log('🔄 AppContent: Rendering...');
  const { loading, error } = useOrganization();
  console.log('📊 AppContent: loading =', loading, 'error =', error);

  if (loading) {
    console.log('⏳ AppContent: Showing loading spinner');
    return (
      <div className="app">
        <div className="app-loading">
          <LoadingSpinner message="Loading application..." />
        </div>
      </div>
    );
  }

  if (error) {
    console.error('❌ Organization context error:', error);
  }

  console.log('✅ AppContent: Rendering main app');

  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <h1>Event Booking Management</h1>
          <OrganizationSwitcher />
        </header>

        <nav className="app-nav">
          <Link to="/events">Events</Link>
          <Link to="/users">Users</Link>
          <Link to="/resources">Resources</Link>
          <Link to="/reports">Reports</Link>
        </nav>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<EventsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/reports" element={<ReportingDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <OrganizationProvider>
        <AppContent />
      </OrganizationProvider>
    </ErrorBoundary>
  );
}

export default App;

