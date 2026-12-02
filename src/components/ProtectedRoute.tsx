import { Navigate, useLocation } from "react-router";
import { isAuthenticated, LOGIN_PATH } from "@/lib/auth";
import type { ReactElement } from "react";

/**
 * Login qilmagan foydalanuvchini login sahifasiga qaytaradi.
 * Avval /main-layout ni URL ga yozib login'ni chetlab o'tish mumkin edi.
 */
const ProtectedRoute = ({ children }: { children: ReactElement }) => {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to={LOGIN_PATH} replace state={{ from: location.pathname }} />;
  }

  return children;
};

export default ProtectedRoute;
