import { useEffect } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom' 
import ProtectedRoute, {AdminRoute} from '@/components/ProtectedRoute'
import HomePage from '@/pages/HomePage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import EventDetailPage from '@/pages/EventDetailPage'
import MyBookingsPage from '@/pages/MyBookingsPage'
import Navbar from '@/components/Navbar'
import AdminPage from './pages/AdminPage'
import ProfilePage from '@/pages/ProfilePage'
import VerifyPage from '@/pages/VerifyPage'
import { useAuthStore } from '@/store/authStore'

function App() {
  
  const navigate = useNavigate();
  const isInitializing = useAuthStore((state) => state.isInitializing);

  useEffect(() => {
    const handleUnauthorized = () => {
      navigate('/login', { replace: true });
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [navigate]);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
         {/* Optional: Add a subtle loading spinner here */}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/admin" 
          element={
            <AdminRoute>
              <AdminPage />
            </AdminRoute>} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/verify/:id" 
          element={<VerifyPage />} 
        />
      </Routes>
    </div>
  </div>
  )
}

export default App