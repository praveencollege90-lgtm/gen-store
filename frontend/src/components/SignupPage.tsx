import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import { AuthField, AuthLayout } from "./store/AuthLayout";
import { toast } from "sonner@2.0.3";
import { API_BASE } from "../config"; // ⭐ ADDED

export function SignupPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setSubmitting(true);
    try {
      // ⭐ REAL BACKEND SIGNUP REQUEST
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Signup failed");
        setSubmitting(false);
        return;
      }

      toast.success("Account created successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      toast.error("Something went wrong");
      console.error(err);
      setSubmitting(false);
    }
  };

  const pw = formData.password;
  const pwMatch = formData.confirmPassword.length > 0 && formData.confirmPassword === pw;
  const set = (field: keyof typeof formData) => (value: string) =>
    setFormData({ ...formData, [field]: value });

  return (
    <AuthLayout
      heading="Join Rangar GenStore and shop smarter."
      intro="Create an account to save your cart, check out faster and unlock member-only offers."
      points={["Free delivery on your first order", "Save your favorite items", "Exclusive member deals every week"]}
    >
      <h1>Create your account</h1>
      <p>It only takes a minute.</p>

      <form onSubmit={handleSubmit} noValidate>
        <AuthField id="name" label="Full name" icon={User} placeholder="Aarav Sharma" autoComplete="name" value={formData.name} onChange={set("name")} />
        <AuthField id="email" label="Email address" icon={Mail} type="email" placeholder="you@example.com" autoComplete="email" value={formData.email} onChange={set("email")} />
        <AuthField id="phone" label="Phone number" icon={Phone} type="tel" placeholder="+91 98765 43210" autoComplete="tel" value={formData.phone} onChange={set("phone")} />
        <AuthField
          id="password"
          label="Password"
          icon={Lock}
          type="password"
          placeholder="At least 6 characters"
          autoComplete="new-password"
          value={formData.password}
          onChange={set("password")}
          hint={
            pw.length === 0 ? "Use at least 6 characters." : pw.length < 6 ? (
              <span className="rg-hint--error">{6 - pw.length} more characters needed</span>
            ) : (
              <span className="rg-hint--ok">Looks good</span>
            )
          }
        />
        <AuthField
          id="confirmPassword"
          label="Confirm password"
          icon={Lock}
          type="password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={set("confirmPassword")}
          hint={
            formData.confirmPassword.length === 0 ? undefined : pwMatch ? (
              <span className="rg-hint--ok">Passwords match</span>
            ) : (
              <span className="rg-hint--error">Passwords do not match</span>
            )
          }
        />

        <button type="submit" className="rg-btn rg-btn--primary rg-btn--lg rg-btn--block" disabled={submitting}>
          {submitting ? <Loader2 className="animate-spin" /> : <UserPlus />}
          {submitting ? "Creating account…" : "Create account"}
        </button>

        <p className="rg-auth-switch">
          Already have an account?{" "}
          <Link to="/login" className="rg-link">
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
