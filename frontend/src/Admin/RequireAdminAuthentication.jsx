import { Navigate } from 'react-router-dom'

function RequireAdminAuthentication({ children }) {
  const isLoggedIn = sessionStorage.getItem('campusSpotlitAdmin') === 'true'

  return isLoggedIn ? children : <Navigate to="/admin/login" replace />
}

export default RequireAdminAuthentication
