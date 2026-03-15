import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../css/Auth.css";
function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  async function handleLogin() {
    setMessage("");
    try {
      const res = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage("Login failed! Please try again.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      if (data.user.role === "admin") navigate("/admin");
      else if (data.user.role === "author") navigate("/author");
      else navigate("/");
    } catch {
      setMessage("Login failed. Please try again.");
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="auth-card">
          <div className="auth-header">
            <p className="auth-eyebrow">Welcome</p>
            <h1>Sign in</h1>
            <p className="auth-sub">Sign in and continue.</p>
          </div>
          <div className="auth-form">
            <label className="field">
              <span>Email</span>
              <input
                placeholder="name@gmail.com"
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button className="auth-btn" onClick={handleLogin}>
              Sign in
            </button>
            {message && <p className="auth-message">{message}</p>}
          </div>
          <div className="auth-footer">
            No account? <Link to="/register">Register</Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
