import { useEffect, useRef, useState } from "react";
import Login from "./pages/Login";
import Home from "./pages/Home";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import { AuthProvider, useAuth } from "./context/AuthContext";

const flightClips = [
  { src: "/videos/cloud-opening.mp4", title: "ABOVE THE ORDINARY" },
  { src: "/videos/aircraft-wing.mp4", title: "YOUR JOURNEY BEGINS" },
  { src: "/videos/cloud-reveal.mp4", title: "DISCOVER THE WORLD" }
];

function FlightTransition({ onComplete }) {
  const [clipIndex, setClipIndex] = useState(0);
  const videoRef = useRef(null);
  const changingRef = useRef(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 1.35;
    }
    changingRef.current = false;
  }, [clipIndex]);

  const finishClip = () => {
    if (changingRef.current) return;
    changingRef.current = true;

    if (clipIndex < flightClips.length - 1) {
      setClipIndex(index => index + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div
      className="flight-film flight-film-interactive"
      role="button"
      tabIndex={0}
      aria-label="Click to continue your journey"
      onClick={finishClip}
      onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          finishClip();
        }
      }}
    >
      <video
        ref={videoRef}
        key={flightClips[clipIndex].src}
        className="flight-film-video"
        src={flightClips[clipIndex].src}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={finishClip}
        onError={finishClip}
      />
      <div className="flight-film-shade" />
      <div className="flight-film-brand">TRAVORA<span>.</span></div>
      <div className="flight-film-caption" key={flightClips[clipIndex].title}>
        <span>THE WORLD IS WAITING</span>
        <h2>{flightClips[clipIndex].title}</h2>
        <div className="flight-film-progress">
          {flightClips.map((clip, index) => (
            <i key={clip.src} className={index <= clipIndex ? "active" : ""} />
          ))}
        </div>
        <small className="flight-click-hint">CLICK TO CONTINUE →</small>
      </div>
    </div>
  );
}

function Application() {
  const { user } = useAuth();
  const [flight, setFlight] = useState(false);
  const isAdminPath = window.location.pathname.startsWith("/admin");
  const isAdminRole = ["agency_admin", "super_admin"].includes(user?.role);

  const enterHome = () => setFlight(true);

  if (isAdminPath) {
    if (!user) return <AdminLogin />;
    if (!isAdminRole) {
      return (
        <main className="admin-access-denied">
          <h1>Access denied</h1>
          <p>This account does not have permission to access the agency dashboard.</p>
          <button onClick={() => {
            localStorage.removeItem("travora_token");
            localStorage.removeItem("travora_user");
            window.location.reload();
          }}>Sign out</button>
          <a href="/">Return to TRAVORA website</a>
        </main>
      );
    }
    return <AdminDashboard />;
  }

  return (
    <>
      {user ? <Home /> : <Login onSuccess={enterHome} />}
      {flight && <FlightTransition onComplete={() => setFlight(false)} />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Application />
    </AuthProvider>
  );
}
