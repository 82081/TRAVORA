import { useState } from "react";
import { loginUser } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, ArrowRight } from "lucide-react";

export default function AdminLogin() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await loginUser({ email: email.trim().toLowerCase(), password });

      // Axios returns the actual API payload inside response.data.
      const result = response.data;

      console.log("TRAVORA admin login:", {
        user: result?.user,
        hasToken: Boolean(result?.token)
      });

      if (!result?.token || !result?.user) {
        throw new Error("The server returned an incomplete login response.");
      }

      const role = String(result.user.role || "").trim().toLowerCase();

      if (!["agency_admin", "super_admin"].includes(role)) {
        throw new Error(`Admin access denied. Account role received: ${role || "missing"}`);
      }

      login(result);
      window.location.assign("/admin");
    } catch (err) {
      console.error("Admin login error:", err);
      setError(err.response?.data?.message || err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="travora-admin-login">
      <div className="admin-login-backdrop" />
      <a className="admin-login-brand" href="/">TRAVORA<span>.</span></a>

      <section className="admin-login-card">
        <div className="admin-login-icon"><ShieldCheck size={27} /></div>
        <p className="admin-eyebrow">AGENCY MANAGEMENT</p>
        <h1>Welcome back.</h1>
        <p className="admin-login-subtitle">Sign in to manage your travel agency.</p>

        <form onSubmit={submit}>
          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="admin@example.com"
            autoComplete="username"
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          {error && <p className="admin-form-error">{error}</p>}

          <button className="admin-submit" disabled={loading}>
            {loading ? "Signing in..." : "Enter dashboard"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="admin-login-footer">AUTHORISED AGENCY PERSONNEL ONLY</p>
        <a className="admin-back-link" href="/">← Back to TRAVORA website</a>
      </section>
    </main>
  );
}