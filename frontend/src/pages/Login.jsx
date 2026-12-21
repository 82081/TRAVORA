import { useState, useEffect, useRef } from "react";
import { loginUser, registerUser } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { UserRound, ShieldCheck, ArrowRight } from "lucide-react";

export default function Login({ onSuccess }) {
  const { login } = useAuth();
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [roleChoice, setRoleChoice] = useState("user");
  const screenRef = useRef(null);
  const frameRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen) return;

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let animationId;

    const animate = () => {
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;

      screen.style.setProperty("--mouse-x", `${currentX}px`);
      screen.style.setProperty("--mouse-y", `${currentY}px`);
      screen.style.setProperty("--mouse-glow-x", `${50 + currentX * 0.12}%`);
      screen.style.setProperty("--mouse-glow-y", `${50 + currentY * 0.12}%`);

      if (frameRef.current) {
        frameRef.current.style.setProperty("--tilt-x", `${-currentY * 0.035}deg`);
        frameRef.current.style.setProperty("--tilt-y", `${currentX * 0.035}deg`);
      }

      animationId = requestAnimationFrame(animate);
    };

    const handlePointerMove = (event) => {
      const rect = screen.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      targetX = x * 22;
      targetY = y * 18;
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    screen.addEventListener("pointermove", handlePointerMove);
    screen.addEventListener("pointerleave", handlePointerLeave);
    animationId = requestAnimationFrame(animate);

    return () => {
      screen.removeEventListener("pointermove", handlePointerMove);
      screen.removeEventListener("pointerleave", handlePointerLeave);
      cancelAnimationFrame(animationId);
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = register
        ? await registerUser({ name, email, password })
        : await loginUser({ email, password });

      const result = response.data || response;

      if (!result?.token || !result?.user) {
        throw new Error("Incomplete login response from server.");
      }

      if (["agency_admin", "super_admin"].includes(result.user.role)) {
        throw new Error("Please use the Admin login to access your agency account.");
      }

      login(result);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const chooseAdmin = () => {
    setRoleChoice("admin");
    window.location.assign("/admin");
  };

  return (
    <main className="auth-screen travora-parallax" ref={screenRef}>
      <div className="auth-image" />
      <div className="auth-parallax-glow" />
      <div className="auth-shade" />

      <nav className="auth-nav">
        <a className="brand" href="/">TRAVORA<span>.</span></a>
        <span>YOUR JOURNEY BEGINS HERE</span>
      </nav>

      <section className="auth-content">
        <div className="auth-copy">
          <p className="eyebrow">DISCOVER THE EXTRAORDINARY</p>
          <h1>Some journeys<br />change <i>everything.</i></h1>
          <p className="auth-description">
            Find your next escape. Discover remarkable places.
            Make memories that stay with you forever.
          </p>
        </div>

        <div className="auth-right-column" ref={frameRef}>
          <div className="travora-role-selector">
            <div className="role-selector-heading">
              <span>YOUR TRAVORA EXPERIENCE</span>
              <span className="role-live-dot" />
            </div>

            <div className="role-selector-options">
              <button
                type="button"
                className={`role-option ${roleChoice === "user" ? "selected" : ""}`}
                onClick={() => setRoleChoice("user")}
              >
                <span className="role-icon"><UserRound size={21} /></span>
                <span className="role-copy">
                  <strong>Traveller</strong>
                  <small>Explore and book journeys</small>
                </span>
                <span className="role-arrow"><ArrowRight size={17} /></span>
              </button>

              <button
                type="button"
                className="role-option"
                onClick={chooseAdmin}
              >
                <span className="role-icon"><ShieldCheck size={21} /></span>
                <span className="role-copy">
                  <strong>Agency Admin</strong>
                  <small>Manage your travel agency</small>
                </span>
                <span className="role-arrow"><ArrowRight size={17} /></span>
              </button>
            </div>
          </div>

          <form className="auth-card" onSubmit={submit}>
            <p className="eyebrow">WELCOME TO TRAVORA</p>
            <h2>{register ? "Create your account" : "Welcome back"}</h2>
            <p className="form-subtitle">
              {register ? "Start planning your next adventure." : "Sign in to continue your journey."}
            </p>

            {register && (
              <label>
                Full name
                <input value={name} onChange={e => setName(e.target.value)}
                  placeholder="Your full name" required />
              </label>
            )}

            <label>
              Email address
              <input type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" required />
            </label>

            <label>
              Password
              <input type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password" minLength="8" required />
            </label>

            {error && <p className="form-error">{error}</p>}

            <button className="gold-button" disabled={loading}>
              {loading ? "Please wait..." : register ? "CREATE ACCOUNT →" : "SIGN IN →"}
            </button>

            <p className="switch-auth">
              {register ? "Already have an account?" : "New to TRAVORA?"}
              <button type="button" onClick={() => {
                setRegister(!register);
                setError("");
              }}>
                {register ? " Sign in" : " Create account"}
              </button>
            </p>
            <p className="secure-note">SECURE ACCESS · YOUR JOURNEY, YOUR WAY</p>
          </form>
        </div>
      </section>

      <footer className="auth-footer">
        <span>TRAVEL BEYOND THE ORDINARY</span>
        <span>© 2026 TRAVORA</span>
      </footer>
    </main>
  );
}