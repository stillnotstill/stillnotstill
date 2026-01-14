import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateProfile from './pages/CreateProfile';
import Discover from './pages/Discover';
import Matches from './pages/Matches';
import Conversation from './pages/Conversation';
import Profile from './pages/Profile';

// Components
import Navigation from './components/Navigation';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {user && <Navigation />}
      <main className="page">
        <div className="container">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={user ? <Navigate to="/discover" /> : <Landing />} />
            <Route path="/login" element={user ? <Navigate to="/discover" /> : <Login />} />
            <Route path="/register" element={user ? <Navigate to="/discover" /> : <Register />} />

            {/* Protected routes */}
            <Route
              path="/create-profile"
              element={
                <ProtectedRoute>
                  <CreateProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/discover"
              element={
                <ProtectedRoute>
                  {user && !user.has_profile ? <Navigate to="/create-profile" /> : <Discover />}
                </ProtectedRoute>
              }
            />
            <Route
              path="/matches"
              element={
                <ProtectedRoute>
                  <Matches />
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages/:userId"
              element={
                <ProtectedRoute>
                  <Conversation />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </main>
      {user && user.has_profile && <BottomNav />}
    </div>
  );
}

function BottomNav() {
  return (
    <nav className="bottom-nav">
      <a href="/discover" className="bottom-nav-item">
        Discover
      </a>
      <a href="/matches" className="bottom-nav-item">
        Matches
      </a>
      <a href="/profile" className="bottom-nav-item">
        Profile
      </a>
    </nav>
  );
}

export default App;
