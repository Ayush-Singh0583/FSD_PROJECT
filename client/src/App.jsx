import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import Calendar from './pages/Calendar';
import SubEvents from './pages/SubEvents';
import Submissions from './pages/Submissions';
import Participants from './pages/Participants';
import JudgePanel from './components/JudgePanel';
import Reports from './pages/Reports';
import Announcements from './pages/Announcements';
import Volunteers from './pages/Volunteers';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import FeedbackPage from './pages/Feedback';
import Attendance from './pages/Attendance';
import AdminPanel from './pages/AdminPanel';

function PrivateLayout() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)',
      }}>
        <div className="loading-container">
          <div className="spinner" />
          <span className="loading-text">Initializing EventSphere…</span>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<PrivateLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/events" element={<Events />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/sub-events" element={<SubEvents />} />
        <Route path="/participants" element={<Participants />} />
        <Route path="/submissions" element={<Submissions />} />
        <Route path="/judge" element={<JudgePanel />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/volunteers" element={<Volunteers />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<AdminPanel />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
