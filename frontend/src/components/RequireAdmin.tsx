import { ReactNode, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { toast } from "sonner@2.0.3";
import { API_BASE } from "../config";
import { LoadingSpinner } from "./shared";

type Status = "checking" | "admin" | "not-admin" | "logged-out";

// Shows its children only to a logged-in admin. Asks the API who the token
// belongs to, so a token edited in the browser doesn't get through. The API
// checks admin rights again on every admin call.
export function RequireAdmin({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setStatus("logged-out");
      return;
    }
    fetch(`${API_BASE}/auth/verify-token`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) {
          localStorage.removeItem("token"); // expired or invalid
          setStatus("logged-out");
          return;
        }
        const data = await res.json();
        setStatus(data.user?.role === "admin" ? "admin" : "not-admin");
      })
      .catch(() => setStatus("logged-out"));
  }, []);

  useEffect(() => {
    if (status === "not-admin") toast.error("Admin access required");
    if (status === "logged-out") toast.error("Please log in as an admin");
  }, [status]);

  if (status === "checking")
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  if (status === "logged-out")
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (status === "not-admin") return <Navigate to="/" replace />;
  return <>{children}</>;
}
