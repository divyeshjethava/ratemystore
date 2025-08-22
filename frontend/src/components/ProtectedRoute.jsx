import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
  const { user } = useContext(AuthContext);

  // Not logged in → redirect to login
  if (!user) {
   
    return <Navigate to="/login" replace />;
  }

  // Role check (case-insensitive)
  if (roles && !roles.map(r => r.toUpperCase()).includes(user.role?.toUpperCase())) {
   
    return <Navigate to="/" replace />;
  }

  //console.log("✅ Access granted");
  return children;
};

export default ProtectedRoute;
