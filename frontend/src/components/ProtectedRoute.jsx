import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { customer, token } = useAuth();
  const location = useLocation();
  if (!token || !customer) return <Navigate to="/" replace state={{ from: location }} />;
  if (role && customer.role !== role) return <Navigate to="/my-parcels" replace />;
  return children;
}
