import { Link } from "react-router-dom";
import "../css/SiteFooter.css";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <div className="site-footer-brand">
          <p className="site-footer-logo">InkNest</p>
          <ul className="site-footer-contact-list">
            <li>
              <span className="site-footer-contact-label">Contact</span>
              <a href="mailto:contact@inknest.com">contact@inknest.com</a>
            </li>
            <li>
              <span className="site-footer-contact-label">Phone</span>
              <a href="tel:+4917612345678">+49 176 12345678</a>
            </li>
            <li>
              <span className="site-footer-contact-label">Location</span>
              <span>Berlin, Germany</span>
            </li>
          </ul>
        </div>

        <div className="site-footer-grid">
          <div className="site-footer-column">
            <p className="site-footer-heading">Platform</p>
            <ul className="site-footer-links">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/posts">Posts</Link>
              </li>
              <li>
                <Link to="/register">Register</Link>
              </li>
              <li>
                <Link to="/login">Login</Link>
              </li>
            </ul>
          </div>

          <div className="site-footer-column">
            <p className="site-footer-heading">Company</p>
            <ul className="site-footer-links">
              <li>
                <Link to="/about">About us</Link>
              </li>
              <li>
                <a href="mailto:contact@inknest.com">Contact</a>
              </li>
              <li>
                <span>Careers</span>
              </li>
              <li>
                <span>Legal</span>
              </li>
            </ul>
          </div>

          <div className="site-footer-column">
            <p className="site-footer-heading">Ressourcen</p>
            <ul className="site-footer-links">
              <li>
                <Link to="/posts">Blog</Link>
              </li>
              <li>
                <span>Help</span>
              </li>
              <li>
                <span>Guides</span>
              </li>
              <li>
                <span>Support</span>
              </li>
            </ul>
          </div>

          <div className="site-footer-column site-footer-social-column">
            <p className="site-footer-heading">Social</p>
            <div className="site-footer-socials">
              <a
                className="site-footer-social"
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                Fb
              </a>
              <a
                className="site-footer-social"
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                In
              </a>
              <a
                className="site-footer-social"
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
              >
                X
              </a>
              <a
                className="site-footer-social"
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                Ig
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>© {year} InkNest. All rights reserved.</span>
        <div className="site-footer-meta-links">
          <span>Privacy</span>
          <span>Imprint</span>
          <span>Terms of use</span>
        </div>
      </div>
    </footer>
  );
}
