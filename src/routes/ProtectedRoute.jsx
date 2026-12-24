import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowedRoles = [], children }) => {
  const { isAuthenticated, user, rutaPorRol } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.rol)) {
    return (
      <Navigate
        to={rutaPorRol(user?.rol)}
        replace
      />
    );
  }

  return children;
};

export default ProtectedRoute;
