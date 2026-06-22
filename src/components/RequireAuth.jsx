import { Navigate } from "react-router-dom";
import { getAuth, homePathFor } from "../auth";

// Guards a dashboard route. No token → /login. Wrong role → bounce to the
// dashboard that matches the token's role.
const RequireAuth = ({ role, children }) => {
  const auth = getAuth();
  if (!auth || !auth.token) {
    return <Navigate to="/login" replace />;
  }
  if (role && auth.role !== role) {
    return <Navigate to={homePathFor(auth.role)} replace />;
  }
  return children;
};

export default RequireAuth;
