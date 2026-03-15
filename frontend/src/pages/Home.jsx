import { useNavigate } from "react-router-dom";
import SiteFooter from "./SiteFooter";
import "../css/Home.css";

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const canAccessAuthor = !!token && role === "author";
  const canAccessAdmin = !!token && role === "admin";
  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="home">
      <header className="home-hero">
        <nav className="home-nav">
          <div className="brand">
            <span className="brand-mark">Ink</span>
            <span className="brand-dot">•</span>
            <span className="brand-sub">Nest</span>
          </div>
          <div className="nav-right">
            <div className="nav-links">
              <button
                className="nav-link-btn"
                onClick={() => scrollToSection("featured")}
              >
                New
              </button>
              <button
                className="nav-link-btn"
                onClick={() => scrollToSection("topics")}
              >
                Topics
              </button>
              <button className="nav-link-btn" onClick={() => navigate("/about")}>
                About us
              </button>
            </div>
            <div className="nav-actions">
              <button className="ghost-btn" onClick={() => navigate("/login")}>
                Login
              </button>
              <button className="solid-btn" onClick={() => navigate("/register")}>
                Register
              </button>
            </div>
          </div>
        </nav>

        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Our Blog</p>
            <h1>
              Great posts.
              <span> Easy to read, quick to find.</span>
            </h1>
            <p className="subcopy">
              Find posts about topics that interest you, fast.
            </p>
            <div className="hero-cta">
              <button className="solid-btn" onClick={() => navigate("/posts")}>
                View posts
              </button>
              {canAccessAuthor && (
                <button
                  className="outline-btn"
                  onClick={() => navigate("/author")}
                >
                  Author page
                </button>
              )}
              {canAccessAdmin && (
                <button className="outline-btn" onClick={() => navigate("/admin")}>
                  Admin page
                </button>
              )}
            </div>
            <div className="hero-stats">
              <div>
                <h3>300+</h3>
                <p>Total posts</p>
              </div>
              <div>
                <h3>50+</h3>
                <p>Active authors</p>
              </div>
            </div>
          </div>

          <div className="hero-panel">
            <div className="panel-card" style={{ "--d": "0.1s" }}>
              <div className="panel-label">New</div>
              <h4>Writing made easy</h4>
              <p>Start your first post quickly and simply.</p>
              <div className="panel-meta">Guide · 5 min</div>
            </div>
            <div className="panel-card" style={{ "--d": "0.2s" }}>
              <div className="panel-label">Popular</div>
              <h4>Post regularly</h4>
              <p>Small steps that help every day.</p>
              <div className="panel-meta">Practice · 7 min</div>
            </div>
          </div>
        </div>
      </header>

      <section className="home-section" id="featured">
        <div className="section-head">
          <h2>New</h2>
          <p>Here are a few fresh posts.</p>
        </div>
        <div className="featured-grid">
          <article className="feature-card" style={{ "--d": "0.1s" }}>
            <div className="feature-tag">Writing</div>
            <h3>Just get started</h3>
            <p>Start without stress.</p>
            <div className="feature-meta">Anna · 6 min</div>
          </article>
          <article className="feature-card" style={{ "--d": "0.2s" }}>
            <div className="feature-tag">Daily life</div>
            <h3>More focus every day</h3>
            <p>Simple tips to reduce distractions.</p>
            <div className="feature-meta">Omar · 5 min</div>
          </article>
        </div>
      </section>

      <section className="home-section" id="topics">
        <div className="section-head">
          <h2>Topics</h2>
          <p>Choose a topic and start reading.</p>
        </div>
        <div className="topic-grid">
          <div className="topic-card" style={{ "--d": "0.1s" }}>
            <h3>Tech</h3>
            <p>Web, tools, and simple guides.</p>
            <span>12 articles</span>
          </div>
          <div className="topic-card" style={{ "--d": "0.2s" }}>
            <h3>Productivity</h3>
            <p>Learn, plan, and work better.</p>
            <span>9 articles</span>
          </div>
          <div className="topic-card" style={{ "--d": "0.3s" }}>
            <h3>Community</h3>
            <p>Share ideas and learn from each other.</p>
            <span>7 articles</span>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
