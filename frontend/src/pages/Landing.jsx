import { Link } from 'react-router-dom';
import "../landing.css";
import {
  ArrowRight,
  ArrowDownRight,
  Compass,
  Sparkles,
} from 'lucide-react';

export default function Landing() {
  return (
    <>
      <header className="site-header">
        <Link className="brand" to="/">
          <span className="brand__mark">
            <Compass size={21} />
          </span>
          <span className="brand__name">
            local<span>food</span><i>.</i>
          </span>
        </Link>

        <nav className="header-nav">
          <Link to="/login">Login</Link>
        </nav>

        <Link className="header-cta" to="/register">
          Sign Up <ArrowRight size={16} />
        </Link>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero__copy">
            <div className="eyebrow">
              <span className="eyebrow__dot" />
              A little closer to local
            </div>

            <h1>
              The best way<br />
              to know a place<br />
              is <em>to taste it.</em>
            </h1>

            <p className="hero__description">
              A field guide to the dishes that make India
              feel like nowhere else. Find your next favourite,
              one plate at a time.
            </p>

            <Link className="hero__button" to="/login">
              Explore the menu <ArrowRight size={18} />
            </Link>

            <div className="hero__footnote">
              <Sparkles size={14} />
              Real dishes. Local prices. Zero guesswork.
            </div>
          </div>

          <div className="hero__visual">
            <img
              src="https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1400&q=90"
              alt="Hyderabadi biryani"
            />

            <div className="hero__image-shade" />

            <div className="hero-note">
              <span className="hero-note__label">
                <span /> TODAY'S TABLE
              </span>
              <span className="hero-note__dish">
                Hyderabadi<br />biryani
              </span>
              <span className="hero-note__origin">
                TELANGANA · FROM ₹220
              </span>
            </div>

            <div className="hero__stamp">
              <span>MADE FOR</span>
              <strong>the<br />curious</strong>
              <ArrowDownRight size={17} />
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>MADE FOR THE HUNGRY-HEARTED</span>
        <span>INDIA, WITH LOVE ♥</span>
      </footer>
    </>
  );
}