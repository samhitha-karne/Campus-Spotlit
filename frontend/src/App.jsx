import { Routes, Route } from 'react-router-dom'

import Landing from './pages/Landing'
import Login from './pages/Login'
import SignupTemp from './pages/SignupTemp'
import ProfileSetup from './pages/ProfileSetup'
import Profile from './pages/Profile'
import HomeTemp from './pages/HomeTemp'
import Reels from './pages/Reels'
import Messages from './pages/Messages'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'


function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignupTemp />} />
      <Route path="/profile-setup" element={<ProfileSetup />} />
      <Route path="/home" element={<HomeTemp />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/reels" element={<Reels />} />
      <Route path="/messages" element={<Messages />} />
      <Route path="/notifications" element={<Notifications />} /> 
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<Landing />} />
    </Routes>
  )
}

export default App