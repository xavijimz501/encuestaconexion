import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export default function ProtectedRoute({
  children,
  requireToken = false,
  requireSurveyStarted = false,
  allowedRoles = [],
  redirectTo = "/"
}) {

  if (requireToken) {
    const token = localStorage.getItem("token");

    if (!token) {
      return <Navigate to={redirectTo} replace />;
    }

    const decoded = jwtDecode(token);
    const perfil = decoded.user.perfilnombre;

    if (allowedRoles.length > 0 && !allowedRoles.includes(perfil)) {
      return <Navigate to={redirectTo} replace />;
    }
  }

  return children;
}
