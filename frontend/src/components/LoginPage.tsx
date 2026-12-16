import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2, Lock, LogIn, Mail } from "lucide-react";
import { AuthField, AuthLayout } from "./store/AuthLayout";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../lib/api";

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  // Where to go after login (set by RequireLogin and Add to cart), otherwise home.
  const from = (useLocation().state as { from?: string } | null)?.from;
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
      const user = await login(formData.email, formData.password);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      navigate(from || (user.role === "admin" ? "/admin" : "/"), { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heading="Welcome back to your neighbourhood store."
      intro="Log in to access your account and start shopping for your favorite products."
      points={["Follow your orders from shelf to door", "Review the products you have bought", "Use promo codes at checkout"]}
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
          <Link to="/info/faq#password" className="rg-link">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="rg-btn rg-btn--primary rg-btn--lg rg-btn--block" disabled={submitting}>
          {submitting ? <Loader2 className="animate-spin" /> : <LogIn />}
          {submitting ? "Logging in…" : "Login"}
        </button>

        {import.meta.env.DEV && (
          <div className="rg-note rg-note--info" style={{ display: "block", marginTop: 16 }}>
            <strong>Demo accounts</strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
              <button
                type="button"
                className="rg-btn rg-btn--outline rg-btn--sm"
                onClick={() => setFormData({ email: "customer@genstore.local", password: "customer123" })}
              >
                Fill in customer
              </button>
              <button
                type="button"
                className="rg-btn rg-btn--outline rg-btn--sm"
                onClick={() => setFormData({ email: "admin@genstore.local", password: "admin123" })}
              >
                Fill in admin
              </button>
            </div>
          </div>
        )}

        <p className="rg-auth-switch">
          Don't have an account?{" "}
          <Link to="/signup" state={{ from }} className="rg-link">
            Sign up
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
