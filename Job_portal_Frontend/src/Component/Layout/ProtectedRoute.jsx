import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { Context } from "../../main";
import LoadingScreen from "../Common/LoadingScreen";

/**
 * Route guard. Pehle koi guard tha hi nahi — jobSeeker seedha /job/post aur
 * /categoryInsert khol sakta tha (PostJob ka apna check comment kiya hua tha).
 *
 * `authLoading` respect karna zaroori hai, warna auth resolve hone se pehle
 * isAuthorized === null (falsy) hone ki wajah se logged-in user ko bhi
 * /login pe flash-redirect kar diya jata tha.
 */
function ProtectedRoute({ children, employerOnly = false }) {
  const { isAuthorized, authLoading, user } = useContext(Context);

  if (authLoading || isAuthorized === null) {
    return <LoadingScreen label="Checking your session..." />;
  }

  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }

  if (employerOnly && user?.role !== "employer") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
