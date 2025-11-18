import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useUserStore } from '@/store/userStore';

interface ProtectedRouteProps {
  allowedRoles: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user,token } = useUserStore();
  console.log("token===========ProtectedRoute",token);
  

  if (!token) {
    // If not authenticated, redirect to login page
    return <Navigate to="/login" replace />;
  }

  if (user && !allowedRoles.includes(user.role)) {
    // If authenticated but role not allowed, redirect to home page or an unauthorized page
    return <Navigate to="*" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
