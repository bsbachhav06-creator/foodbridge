import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './FoodLoopHero.css';

const FOOD_BACKGROUNDS = [
  '/images/food/biryani.jpg',
  '/images/food/thali-boxes.jpg',
  '/images/food/buffet-surplus.jpg',
  '/images/food/bakery.jpg',
  '/images/food/fruit-platters.jpg',
];

const HERO_LINE_1 = ['Don’t', 'Let', 'Good', 'Food'];
const HERO_LINE_2 = ['Go', 'to', 'Waste', 'Today'];
const WORDMARK = 'FoodBridge';

export const FoodLoopHero: React.FC = () => {
  const [activeBgIdx, setActiveBgIdx] = useState(0);

  // Cycle food imagery background smoothly
  useEffect(() => {
    const id = setInterval(() => {
      setActiveBgIdx((prev) => (prev + 1) % FOOD_BACKGROUNDS.length);
    }, 5500);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="loop-hero-root" aria-label="FoodBridge Editorial Showcase">
      {/* 1. Top radial black fade over the food visual */}
      <div className="loop-top-gradient" />

      {/* 2. Hero headline + neon-dot pill button */}
      <div className="loop-hero-content">
        <h1 className="loop-hero-title">
          {HERO_LINE_1.map((word, idx) => (
            <React.Fragment key={`l1-${idx}`}>
              <span className="word-wrapper">
                <span className="word-inner" style={{ animationDelay: `${idx * 0.1}s` }}>
                  {word}
                </span>
              </span>{' '}
            </React.Fragment>
          ))}
          <br />
          {HERO_LINE_2.map((word, idx) => (
            <React.Fragment key={`l2-${idx}`}>
              <span className="word-wrapper">
                <span
                  className="word-inner"
                  style={{ animationDelay: `${(HERO_LINE_1.length + idx) * 0.1}s` }}
                >
                  {word}
                </span>
              </span>{' '}
            </React.Fragment>
          ))}
        </h1>

        <Link to="/login" className="loop-hero-btn">
          <span className="btn-text">Launch Live Demo</span>
          <span className="loop-blinking-dot" />
        </Link>
      </div>

      {/* 3. Centered middle footer-hero metadata & links */}
      <div className="loop-footer-container">
        <div className="loop-footer-top">
          <h2 className="loop-footer-title">Stay in Touch</h2>
          <h2 className="loop-footer-title">Rescue. Share. Repeat.</h2>
        </div>

        <hr className="loop-footer-divider" />

        <div className="loop-footer-bottom">
          <div className="loop-footer-socials">
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="loop-social-icon"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="loop-social-icon"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
              </svg>
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="loop-social-icon"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
          </div>

          <nav className="loop-footer-links" aria-label="Showcase navigation">
            <Link to="/safety" className="loop-footer-link">Food Safety</Link>
            <Link to="/impact-map" className="loop-footer-link">Impact Map</Link>
            <Link to="/emergency" className="loop-footer-link">Emergency</Link>
            <Link to="/stories" className="loop-footer-link">Stories</Link>
            <a href="#live-platform" className="loop-footer-link">Explore ↓</a>
          </nav>

          <div className="loop-footer-copyright">© 2026 FoodBridge</div>
        </div>
      </div>

      {/* 4. Giant bottom wordmark with letter-by-letter left slide reveal */}
      <div className="loop-footer-logo-wrap">
        <h2 className="loop-footer-logo-text" aria-label={WORDMARK}>
          {[...WORDMARK].map((char, idx) => (
            <span key={`ch-${idx}`} className="letter-wrapper">
              <span className="letter-inner" style={{ animationDelay: `${idx * 0.09}s` }}>
                {char}
              </span>
            </span>
          ))}
        </h2>
      </div>

      {/* 5. Bottom 90% looping Food visual backdrop (replacing flower) */}
      <div className="loop-food-container" aria-hidden="true">
        {FOOD_BACKGROUNDS.map((src, idx) => (
          <img
            key={src}
            src={src}
            alt=""
            className={`loop-food-slide ${idx === activeBgIdx ? 'active' : ''}`}
          />
        ))}
        <div className="loop-food-vignette" />
      </div>
    </section>
  );
};
