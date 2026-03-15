import { useNavigate } from "react-router-dom";
import SiteFooter from "./SiteFooter";
import "../css/About.css";

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="about-page">
      <header className="about-hero">
        <p className="about-eyebrow">About Ink Nest</p>
        <h1>This is our blog platform.</h1>
        <p className="about-sub">
          People write posts here. Others can read them easily.
        </p>
        <div className="about-actions">
          <button
            className="about-btn solid"
            onClick={() => navigate("/posts")}
          >
            Go to posts
          </button>
          <button className="about-btn ghost" onClick={() => navigate("/")}>
            Back to home
          </button>
        </div>
      </header>

      <section className="about-grid">
        <article className="about-card">
          <h2>What is here?</h2>
          <p>There are posts, tags, and a simple search.</p>
        </article>

        <article className="about-card">
          <h2>For readers</h2>
          <p>Find a topic quickly and read the full post.</p>
        </article>

        <article className="about-card">
          <h2>For authors</h2>
          <p>
            Create posts, save them as drafts, and publish them later.
          </p>
        </article>
      </section>

      <section className="about-mission">
        <h2>Our goal</h2>
        <p>We want a site that is simple and works well.</p>
      </section>

      <SiteFooter />
    </div>
  );
}
