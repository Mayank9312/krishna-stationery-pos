import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {

  // JWT Token Check
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;