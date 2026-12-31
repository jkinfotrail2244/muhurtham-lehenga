import { useId, useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Package,
  Tag,
} from "lucide-react";

import AdminApp from "./AdminApp";

import "./admin-access.css";
import { changeDevPassword, devCredentialVersion, verifyDevPassword } from "./services/devPasswordService";
import { notifyError } from "./services/adminAlerts";

/* ==========================================================
   ADMIN SESSION CONFIGURATION
   Development authentication only
========================================================== */

const SESSION_KEY = "muhurtham.mock-admin-session";

const REMEMBER_KEY = "muhurtham.mock-admin-remember";

const EMAIL = "admin@muhurtham.com";

const PASSWORD = "Muhurtham@123";

/* ==========================================================
   SESSION HELPERS
========================================================== */

function readSession(): boolean {
  if (!import.meta.env.DEV) return false;
  try {
    const version = devCredentialVersion();
    const remembered = localStorage.getItem(REMEMBER_KEY)?.split("|");
    return sessionStorage.getItem(SESSION_KEY) === version ||
      (remembered?.[0] === version && Number(remembered[1]) > Date.now());
  } catch {
    return false;
  }
}

function safePath(value: unknown): string {
  if (
    typeof value !== "string" ||
    !(value === "/admin" || value.startsWith("/admin/")) ||
    /^\/admin\/login(?:[/?#]|$)/i.test(value) ||
    /\\/.test(value)
  ) {
    return "/admin";
  }

  return value;
}

/* ==========================================================
   MUHURTHAM BRAND LOGO
========================================================== */

function BrandLogo() {
  return (
    <Link
      className="ml-logo"
      to="/en"
      aria-label="Muhurtham Collection — Home"
    >
      <span className="ml-logo-name">
        MUHURTHAM
      </span>

      <span className="ml-logo-script">
        Collection
      </span>

      <span className="ml-logo-est">
        <span aria-hidden="true" />

        <span>EST. 2020</span>

        <span aria-hidden="true" />
      </span>
    </Link>
  );
}

/* ==========================================================
   LOTUS DECORATION
========================================================== */

function Lotus() {
  return (
    <svg
      viewBox="0 0 40 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 30C12 23 13 13 20 4C27 13 28 23 20 30Z" />

      <path d="M20 30C7 27 5 17 6 11C16 13 20 20 20 30Z" />

      <path d="M20 30C33 27 35 17 34 11C24 13 20 20 20 30Z" />

      <path d="M20 30C10 34 4 28 1 22C10 20 17 24 20 30Z" />

      <path d="M20 30C30 34 36 28 39 22C30 20 23 24 20 30Z" />
    </svg>
  );
}

/* ==========================================================
   BRAND IMAGE
   Preserve the existing PNG and curved layout
========================================================== */

function BrandImage() {
  const clipId = useId();
  const gradientId = useId();

  return (
    <svg
      className="ml-photo"
      viewBox="0 0 950 941"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M790 0C565 190 490 460 610 941H950V0Z" />
        </clipPath>

        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop stopColor="#87623E" />

          <stop
            offset="0.45"
            stopColor="#E5CEAC"
          />

          <stop
            offset="1"
            stopColor="#BD9866"
          />
        </linearGradient>
      </defs>

      <image
        href="/admin/login-reference.png"
        width="1672"
        height="941"
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clipId})`}
      />

      <path
        d="M790 0C565 190 490 460 610 941"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="7"
      />
    </svg>
  );
}

/* ==========================================================
   LEFT BRAND PANEL
========================================================== */

function BrandPanel() {
  return (
    <section
      className="ml-brand-panel"
      aria-label="Muhurtham Collection"
    >
      <BrandImage />

      <div className="ml-brand-content">
        <BrandLogo />

        <div className="ml-story">
          <p className="ml-eyebrow">
            THE ADMIN WORKSPACE
          </p>

          <h1>
            Beautiful
            <br />
            collections.
            <br />
            Thoughtfully
            <br />

            <span>managed.</span>
          </h1>

          <span
            className="ml-gold-rule"
            aria-hidden="true"
          />

          <p className="ml-story-description">
            One place to manage your collections,
            website content, offers and showroom
            appointments.
          </p>

          <div className="ml-features">
            <div>
              <span className="ml-feature-icon">
                <Package aria-hidden="true" />
              </span>

              <p>
                Manage
                <br />
                Products
              </p>
            </div>

            <div>
              <span className="ml-feature-icon">
                <CalendarDays aria-hidden="true" />
              </span>

              <p>
                Manage
                <br />
                Appointments
              </p>
            </div>

            <div>
              <span className="ml-feature-icon">
                <Tag aria-hidden="true" />
              </span>

              <p>
                Create
                <br />
                Offers
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================
   LOGIN TYPES
========================================================== */

type LoginProps = {
  onLogin: (
    email: string,
    password: string,
    remember: boolean,
  ) => Promise<string | null>;
};

/* ==========================================================
   LOGIN PAGE
========================================================== */

function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [remember, setRemember] = useState(false);

  const [visible, setVisible] = useState(false);

  const [message, setMessage] = useState("");

  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const error = await onLogin(email, password, remember);
      setMessage(error ?? "");
      if (error) await notifyError(error);
    } catch (error) { setMessage("Unable to sign in."); await notifyError(error); }
    finally { setBusy(false); }
  }

  return (
    <main className="ml-login">
      <BrandPanel />

      <section
        className="ml-form-panel"
        aria-labelledby="ml-title"
      >
        <div className="ml-card">

          {/* Lock icon */}

          <div className="ml-lock-wrapper">
            <span
              className="ml-lock-line"
              aria-hidden="true"
            />

            <div className="ml-lock-icon">
              <LockKeyhole aria-hidden="true" />
            </div>

            <span
              className="ml-lock-line"
              aria-hidden="true"
            />
          </div>

          {/* Heading */}

          <p className="ml-eyebrow">
            ADMIN ACCESS
          </p>

          <h2 id="ml-title">
            Welcome back
          </h2>

          <p className="ml-intro">
            Sign in to your Muhurtham Collection dashboard.
          </p>

          {/* Gold lotus divider */}

          <div
            className="ml-lotus-divider"
            aria-hidden="true"
          >
            <span />

            <Lotus />

            <span />
          </div>

          {/* Login form */}

          <form onSubmit={submit}>

            {/* Email address */}

            <div className="ml-field">
              <label htmlFor="ml-email">
                Email address
              </label>

              <div className="ml-input">
                <span className="ml-input-icon">
                  <Mail aria-hidden="true" />
                </span>

                <input
                  id="ml-email"
                  type="email"
                  name="email"
                  autoComplete="username"
                  placeholder="Enter your email"
                  value={email}
                  maxLength={254}
                  required
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage("");
                  }}
                />
              </div>
            </div>

            {/* Password */}

            <div className="ml-field">
              <label htmlFor="ml-password">
                Password
              </label>

              <div className="ml-input">
                <span className="ml-input-icon">
                  <LockKeyhole aria-hidden="true" />
                </span>

                <input
                  id="ml-password"
                  type={visible ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  required
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setMessage("");
                  }}
                />

                <button
                  type="button"
                  className="ml-eye"
                  aria-label={
                    visible
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-pressed={visible}
                  onClick={() =>
                    setVisible((previous) => !previous)
                  }
                >
                  {visible ? (
                    <Eye aria-hidden="true" />
                  ) : (
                    <EyeOff aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember me and password reset */}

            <div className="ml-options">
              <label className="ml-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) =>
                    setRemember(event.target.checked)
                  }
                />

                <span>Keep me signed in</span>
              </label>

              <button
                className="ml-forgot"
                type="button"
                onClick={() =>
                  setMessage(
                    "Password reset is currently unavailable. Please contact the administrator.",
                  )
                }
              >
                
              </button>
            </div>

            {/* Login message */}

            {message && (
              <p
                className="ml-message"
                role="alert"
                aria-live="polite"
              >
                {message}
              </p>
            )}

            {/* Login button */}

            <button
              className="ml-submit"
              type="submit"
              disabled={busy}
            >
              <span
                className="ml-submit-ribbon"
                aria-hidden="true"
              />

              <span
                className="ml-submit-shine"
                aria-hidden="true"
              />

              <span className="ml-submit-label">
                Sign in to dashboard
              </span>

              <ArrowRight
                size={20}
                aria-hidden="true"
              />
            </button>
          </form>

          {/* Back to website */}

          <div className="ml-back">
            <span
              className="ml-back-line"
              aria-hidden="true"
            />

            <Link to="/en">
              <ArrowLeft
                size={17}
                aria-hidden="true"
              />

              <span>Back to website</span>
            </Link>

            <span
              className="ml-back-line"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>
    </main>
  );
}

/* ==========================================================
   ADMIN ACCESS
========================================================== */

export default function AdminAccess() {
  const [authenticated, setAuthenticated] =
    useState(readSession);

  const location = useLocation();

  const navigate = useNavigate();

  const isLogin =
    location.pathname
      .replace(/\/+$/, "")
      .toLowerCase() === "/admin/login";

  const state = location.state as {
    from?: unknown;
  } | null;

  const returnPath = safePath(state?.from);

  /* ========================================================
     LOGIN
  ======================================================== */

  async function login(
    email: string,
    password: string,
    remember: boolean,
  ): Promise<string | null> {
    if (!import.meta.env.DEV) return "Production admin access requires backend authentication.";
    if (
      email.trim().toLowerCase() !== EMAIL ||
      !(await verifyDevPassword(password, PASSWORD))
    ) {
      return "Incorrect email or password. Please try again.";
    }

    try {
      sessionStorage.removeItem(SESSION_KEY);

      localStorage.removeItem(REMEMBER_KEY);

      if (remember) {
        localStorage.setItem(
          REMEMBER_KEY,
          devCredentialVersion() + "|" + String(Date.now() + 7 * 24 * 60 * 60 * 1000),
        );
      } else {
        sessionStorage.setItem(
          SESSION_KEY,
          devCredentialVersion(),
        );
      }
    } catch {
      return "Browser storage is unavailable. Enable it and try again.";
    }

    setAuthenticated(true);

    navigate(returnPath, {
      replace: true,
    });

    return null;
  }

  /* ========================================================
     LOGOUT
  ======================================================== */

  function logout() {
    try {
      sessionStorage.removeItem(SESSION_KEY);

      localStorage.removeItem(REMEMBER_KEY);
    } catch {
      // Clear the current in-memory session below.
    }

    setAuthenticated(false);

    navigate("/admin/login", {
      replace: true,
      state: null,
    });
  }

  /* ========================================================
     PROTECTED ADMIN ROUTES
  ======================================================== */

  if (!authenticated) {
    return isLogin ? (
      <Login onLogin={login} />
    ) : (
      <Navigate
        to="/admin/login"
        replace
        state={{
          from:
            location.pathname +
            location.search +
            location.hash,
        }}
      />
    );
  }

  if (isLogin) {
    return (
      <Navigate
        to={returnPath}
        replace
      />
    );
  }

  /* ========================================================
     ADMIN DASHBOARD
  ======================================================== */

  return (
    <div className="mc-admin-access">
      <AdminApp onLogout={logout} onChangePassword={import.meta.env.DEV ? (current, next) => changeDevPassword(current, next, PASSWORD) : undefined} />
    </div>
  );
}