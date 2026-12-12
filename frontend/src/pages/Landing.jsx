
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Landing.css'

const images = {
  hero: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000',
  campus: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800',
  friends: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800',
  event: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800',
  student: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800',
}

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const goHome = () => {
    closeMenu()
    if (window.location.pathname === '/') {
      window.history.replaceState(null, '', '/')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div className="landing-page">
      <header className="landing-navbar">
        <Link to="/" className="landing-logo" onClick={goHome}>
          <span className="logo-icon">C</span>
          <span>Campus <b>Spotlit</b></span>
        </Link>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={`landing-nav-links ${menuOpen ? 'nav-open' : ''}`}>
          <Link to="/" onClick={goHome}>Home</Link>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#features" onClick={closeMenu}>Features</a>
          <a href="#discover" onClick={closeMenu}>Discover</a>
          <Link to="/login" className="nav-login" onClick={closeMenu}>Login</Link>
          <Link to="/signup" className="nav-signup" onClick={closeMenu}>
            Sign Up <span>↗</span>
          </Link>
        </nav>
      </header>

      <main>
        {/* HERO */}
        <section className="landing-hero" id="home">
          <div className="hero-content">
            <div className="hero-label">
              <span className="label-dot"></span>
              YOUR CAMPUS. YOUR COMMUNITY.
            </div>

            <h1>
              Your campus life
              <br />
              deserves the <span>spotlight.</span>
            </h1>

            <p className="hero-tagline">Get seen. Get known. Get famous.</p>

            <p className="hero-description">
              A place where students share their moments, discover campus
              events, showcase their talents and make unforgettable memories.
            </p>

            <div className="hero-actions">
              <Link to="/signup" className="primary-btn">
                Join the community <span>↗</span>
              </Link>
              <a href="#about" className="secondary-btn">
                Explore more <span>↓</span>
              </a>
            </div>

            <div className="hero-social-proof">
              <div className="avatar-stack">
                <img src={images.student} alt="Student" />
                <img src={images.friends} alt="Students" />
                <img src={images.campus} alt="Campus students" />
              </div>
              <div>
                <strong>Made for students</strong>
                <small>Every campus has a story.</small>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-main">
              <img src={images.hero} alt="Friends enjoying campus life" />
            </div>
            <div className="hero-image-small">
              <img src={images.campus} alt="Students at college" />
            </div>
            <div className="hero-floating-card">
              <span className="floating-icon">✦</span>
              <div>
                <strong>Your moment matters!</strong>
                <small>Share it with your campus.</small>
              </div>
            </div>
            <div className="hero-sticker">
              <span>MAKE</span>
              <strong>IT</strong>
              <span>HAPPEN ✦</span>
            </div>
            <div className="hero-circle-decoration"></div>
          </div>
        </section>

        {/* MARQUEE */}
        <div className="landing-marquee">
          <div className="marquee-track">
            <span>CREATE</span><i>✦</i>
            <span>CONNECT</span><i>✦</i>
            <span>SHARE</span><i>✦</i>
            <span>CELEBRATE</span><i>✦</i>
            <span>CREATE</span><i>✦</i>
            <span>CONNECT</span><i>✦</i>
            <span>SHARE</span><i>✦</i>
            <span>CELEBRATE</span><i>✦</i>
          </div>
        </div>

        {/* ABOUT */}
        <section className="landing-about" id="about">
          <div className="about-visual">
            <img src={images.friends} alt="College friends together" />
            <div className="about-note">
              <span>✦</span>
              More than just a college app.
            </div>
          </div>

          <div className="about-content">
            <span className="section-eyebrow">ABOUT CAMPUS SPOTLIT</span>
            <h2>
              College memories
              <br />
              deserve to be <span>seen.</span>
            </h2>
            <p>
              College is more than classrooms and assignments. It's friendships,
              festivals, talents, achievements, events and moments that stay
              with us forever.
            </p>
            <p>
              Campus Spotlit brings your campus community together in one
              exciting space. Share your creativity, meet people and let your
              college life shine.
            </p>
            <Link to="/signup" className="text-link">
              Become a part of us <span>↗</span>
            </Link>
          </div>
        </section>

        {/* FEATURES */}
        <section className="landing-features" id="features">
          <div className="section-heading">
            <span className="section-eyebrow">WHAT YOU CAN DO</span>
            <h2>
              Your campus, <span>your stage.</span>
            </h2>
            <p>
              Everything happening around your college, all in one place.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-number">01</div>
              <div className="feature-icon">▧</div>
              <h3>Share your moments</h3>
              <p>
                Post pictures, stories and memories. Let your friends see
                what's happening in your college life.
              </p>
              <img
                src={images.campus}
                alt="Students sharing campus moments"
              />
            </article>

            <article className="feature-card">
              <div className="feature-number">02</div>
              <div className="feature-icon">♡</div>
              <h3>Connect with students</h3>
              <p>
                Find new friends, follow creators and become part of your
                campus community.
              </p>
              <img
                src={images.friends}
                alt="College friends connecting"
              />
            </article>

            <article className="feature-card">
              <div className="feature-number">03</div>
              <div className="feature-icon">✦</div>
              <h3>Discover campus events</h3>
              <p>
                Stay updated with college festivals, activities, competitions
                and exciting opportunities.
              </p>
              <img
                src={images.event}
                alt="Students celebrating a college event"
              />
            </article>
          </div>
        </section>

        {/* DISCOVER */}
        <section className="landing-discover" id="discover">
          <div className="discover-content">
            <span className="section-eyebrow">DISCOVER YOUR CAMPUS</span>
            <h2>
              There's more to
              <br />
              college than <span>classes.</span>
            </h2>
            <p>
              From campus events to student creators, discover the people,
              activities and experiences that make your college unique.
            </p>
            <Link to="/signup" className="primary-btn">
              Start exploring <span>↗</span>
            </Link>
          </div>

          <div className="discover-image">
            <img src={images.event} alt="Students celebrating together" />
            <div className="discover-image-caption">
              <span>YOUR CAMPUS STORY</span>
              <strong>Starts right here. ✦</strong>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="landing-cta">
          <div className="cta-decoration">✳</div>
          <span className="section-eyebrow">YOUR SPOTLIGHT IS WAITING</span>
          <h2>
            Don't just be a student.
            <br />
            Be <span>the highlight.</span>
          </h2>
          <p>Your people. Your moments. Your campus. Your story.</p>
          <Link to="/signup" className="cta-button">
            Get started for free <span>↗</span>
          </Link>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="landing-logo" onClick={goHome}>
              <span className="logo-icon">C</span>
              <span>Campus <b>Spotlit</b></span>
            </Link>
            <p>Get seen. Get known. Get famous.</p>
          </div>

          <div className="footer-links">
            <Link to="/" onClick={goHome}>Home</Link>
            <a href="#about">About</a>
            <a href="#features">Features</a>
            <a href="#discover">Discover</a>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Campus Spotlit. All rights reserved.</span>
          <span>Made for campus life. ✦</span>
        </div>
      </footer>
    </div>
  )
}

export default Landing
