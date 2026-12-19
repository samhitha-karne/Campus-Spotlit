
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { hasRegisteredAccount } from './authStorage'
import UserSidebar from './components/UserSidebar'

// USER PAGES
import Landing from './pages/Landing'
import Login from './pages/Login'
import SignupTemp from './pages/SignupTemp'
import ProfileSetup from './pages/ProfileSetup'
import HomeTemp from './pages/HomeTemp'
import Profile from './pages/MyProfile'
import UserProfile from './pages/UserProfile'
import Reels from './pages/Reels'
import Notifications from './pages/Notifications'
import Messages from './pages/Messages'
import Settings from './pages/Settings'

// ADMIN PAGES
import AdminLogin from './Admin/AdminLogin'
import AdminDashboard from './Admin/AdminDashboard'
import AdminAccess from './Admin/AdminAccess'
import AdminSidebar from './Admin/AdminSidebar'
import UserManagement from './Admin/UserManagement'
import CollegeManagement from './Admin/CollegeManagement'
import PostManagement from './Admin/PostManagement'
import ReelManagement from './Admin/ReelManagement'
import AIContentDetector from './Admin/AIContentDetector'
import CommentModeration from './Admin/CommentModeration'
import ReportsManagement from './Admin/ReportsManagement'
import EventsManagement from './Admin/EventsManagement'
import AnnouncementsManagement from './Admin/AnnouncementsManagement'
import ActivityLogs from './Admin/ActivityLogs'
import AdminSettings from './Admin/AdminSettings'

// ADMIN AUTHENTICATION
import RequireAdminAuthentication from './Admin/RequireAdminAuthentication'

// USER PROTECTION
function RequireAuthentication() {
  const isLoggedIn =
    localStorage.getItem('campusSpotlitLoggedIn') === 'true'

  const hasAccount = hasRegisteredAccount()

  if (!hasAccount) {
    return <Navigate to="/signup" replace />
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

// ADMIN LAYOUT
function AdminLayout() {
  return (
    <RequireAdminAuthentication>
      <div className="admin-layout">
        <AdminSidebar />
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </RequireAdminAuthentication>
  )
}

function UserLayout() {
  const location = useLocation()

  return (
    <>
      <UserSidebar />
      <div className="user-page-content">
        <Outlet key={location.key} />
      </div>
    </>
  )
}

function App() {
  return (
    <Routes>
      {/* PUBLIC USER ROUTES */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignupTemp />} />

      {/* PROTECTED USER ROUTES */}
      <Route element={<RequireAuthentication />}>
        <Route path="/profile-setup" element={<ProfileSetup />} />
        <Route element={<UserLayout />}>
          <Route path="/home" element={<HomeTemp />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/users/:username" element={<UserProfile />} />
          <Route path="/reels" element={<Reels />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* ADMIN AUTH ROUTES */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/register" element={<Navigate to="/admin/login" replace />} />

      {/* PROTECTED ADMIN ROUTES */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />

        <Route path="users" element={<UserManagement />} />
        <Route path="colleges" element={<CollegeManagement />} />
        <Route path="posts" element={<PostManagement />} />
        <Route path="reels" element={<ReelManagement />} />

        <Route path="ai-detector" element={<AIContentDetector />} />
        <Route path="comments" element={<CommentModeration />} />

        <Route path="reports" element={<ReportsManagement />} />
        <Route path="events" element={<EventsManagement />} />
        <Route path="announcements" element={<AnnouncementsManagement />} />

        <Route path="activity" element={<ActivityLogs />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="access" element={<AdminAccess />} />
      </Route>

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
