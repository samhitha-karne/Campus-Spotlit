
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'

import Landing from './pages/Landing'
import Login from './pages/Login'
import SignupTemp from './pages/SignupTemp'
import ProfileSetup from './pages/ProfileSetup'
import HomeTemp from './pages/HomeTemp'
import Profile from './pages/MyProfile.jsx'
import UserProfile from './pages/UserProfile'
import Reels from './pages/Reels'
import Notifications from './pages/Notifications'
import Messages from './pages/Messages'
import Settings from './pages/Settings'
import { hasRegisteredAccount } from './authStorage'

function RequireAuthentication() {
  const isLoggedIn = localStorage.getItem('campusSpotlitLoggedIn') === 'true'
  const hasAccount = hasRegisteredAccount()

  return isLoggedIn && hasAccount ? <Outlet /> : <Navigate to="/login" replace />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignupTemp />} />
      <Route element={<RequireAuthentication />}>
        <Route path="/profile-setup" element={<ProfileSetup />} />
        <Route path="/home" element={<HomeTemp />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/users/:username" element={<UserProfile />} />
        <Route path="/reels" element={<Reels />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
