import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/Auth.css";

function Register() {
  const [role, setRole] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  async function register() {
    const res = await fetch("http://localhost:3000/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password, role }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage("Registration failed!");
      return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.user.role);

    setMessage("");
    if (data.user.role === "author") navigate("/author");
    else if (data.user.role === "admin") navigate("/admin");
    else navigate("/");
  }
  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="auth-card">
          <div className="auth-header">
            <p className="auth-eyebrow">New here?</p>
            <h1>Create account</h1>
            <p className="auth-sub">Create an account and get started.</p>
          </div>
          <div className="auth-form">
            <label className="field">
              <span>Email</span>
              <input
                type="text"
                placeholder="name@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Name</span>
              <input
                type="text"
                placeholder="your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Role</span>
              <input
                type="text"
                placeholder="author or reader"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </label>
            <button className="auth-btn" onClick={register}>
              Register
            </button>
            {message && <p className="auth-message">{message}</p>}
          </div>
          <div className="auth-footer">
            Already have an account? <Link to="/login">Login</Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Register;
