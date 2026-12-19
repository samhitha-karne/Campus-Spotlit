import { Navigate } from 'react-router-dom'
import { getAdminSession } from './adminAccounts'

function RequireAdminAuthentication({ children }) {
  const adminSession = getAdminSession()

  return adminSession ? children : <Navigate to="/admin/login" replace />
}

export default RequireAdminAuthentication
