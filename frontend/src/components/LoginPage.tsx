import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2, Lock, LogIn, Mail } from "lucide-react";
import { AuthField, AuthLayout } from "./store/AuthLayout";
import { toast } from "sonner@2.0.3";
import { API_BASE } from "../config"; // ⭐ ADDED

export function LoginPage() {
  const navigate = useNavigate();
  // Where to go after login (set by RequireAdmin), otherwise home.
  const redirectTo = (useLocation().state as { from?: string } | null)?.from || "/";
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    setSubmitting(true);
    try {
      // ⭐ REAL BACKEND LOGIN CALL
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      // If login fails
      if (!res.ok || !data.token) {
        toast.error(data.error || "Login failed");
        setSubmitting(false);
        return;
      }

      // ⭐ Save token for future use (cart, order, dashboard)
      localStorage.setItem("token", data.token);

      toast.success("Login successful!");

      setTimeout(() => {
        navigate(redirectTo);
      }, 1000);
    } catch (error) {
      toast.error("Something went wrong");
      console.error(error);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heading="Welcome back to your neighbourhood store."
      intro="Log in to access your account and start shopping for your favorite products."
      points={["Track your orders in real-time", "Save your favorite items", "Get exclusive deals and offers"]}
    >
      <h1>Login to your account</h1>
      <p>Enter your credentials to access your account</p>

      <form onSubmit={handleSubmit} noValidate>
        <AuthField
          id="email"
          label="Email address"
          icon={Mail}
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={formData.email}
          onChange={(email) => setFormData({ ...formData, email })}
        />
        <AuthField
          id="password"
          label="Password"
          icon={Lock}
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          value={formData.password}
          onChange={(password) => setFormData({ ...formData, password })}
        />

        <div className="rg-auth-row">
          <label className="rg-check" style={{ fontSize: "0.875rem" }}>
            <input type="checkbox" />
            Remember me
          </label>
          <a href="#" className="rg-link">
            Forgot password?
          </a>
        </div>

        <button type="submit" className="rg-btn rg-btn--primary rg-btn--lg rg-btn--block" disabled={submitting}>
          {submitting ? <Loader2 className="animate-spin" /> : <LogIn />}
          {submitting ? "Logging in…" : "Login"}
        </button>

        <p className="rg-auth-switch">
          Don't have an account?{" "}
          <Link to="/signup" className="rg-link">
            Sign up
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
