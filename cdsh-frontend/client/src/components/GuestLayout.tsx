import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Menu, X, LogIn, UserPlus, Briefcase, Calendar, Home } from 'lucide-react';
import './Guest.css';

interface GuestLayoutProps {
  children: React.ReactNode;
}

export default function GuestLayout({ children }: GuestLayoutProps) {
  const [, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Home',          href: '/',              icon: Home     },
    { label: 'Opportunities', href: '/opportunities', icon: Briefcase },
    { label: 'Events',        href: '/events',        icon: Calendar  },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* ── Navbar (always solid) ── */}
      <nav className="gl-nav gl-nav-solid">
        <div className="gl-nav-inner">

          {/* Logo */}
          <button className="gl-logo-btn" onClick={() => navigate('/')}>
            <div className="gl-logo-mark"><span>CDSH</span></div>
            <span className="gl-logo-name gl-logo-name-dark" style={{ display: 'none' }}
              ref={(el) => { if (el) el.style.display = 'inline'; }}>
              Career Development &amp; Sustainability Hub
            </span>
          </button>

          {/* Desktop nav */}
          <div className="gl-nav-links">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.href} className="gl-nav-link gl-nav-link-dark" onClick={() => navigate(item.href)}>
                  <Icon size={15} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Auth + mobile toggle */}
          <div className="gl-nav-actions">
            <button className="gl-btn-signin gl-btn-signin-dark gl-nav-auth-desktop" onClick={() => navigate('/student/login')}>
              <LogIn size={14} />Sign In
            </button>
            {/* <button className="gl-btn-signup gl-nav-auth-desktop" onClick={() => navigate('/student/signup')}>
              <UserPlus size={14} />Sign Up
            </button> */}
            <button
              className="gl-mobile-toggle gl-mobile-toggle-dark"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="gl-mobile-menu">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.href} className="gl-mobile-menu-link"
                  onClick={() => { navigate(item.href); setMobileMenuOpen(false); }}
                >
                  <Icon size={16} />{item.label}
                </button>
              );
            })}
            <div className="gl-mobile-divider" />
            <div className="gl-mobile-auth">
              <button className="gl-btn-signin gl-btn-signin-dark"
                onClick={() => { navigate('/student/login'); setMobileMenuOpen(false); }}>
                <LogIn size={14} />Sign In
              </button>
              {/* <button className="gl-btn-signup"
                onClick={() => { navigate('/student/signup'); setMobileMenuOpen(false); }}>
                <UserPlus size={14} />Sign Up
              </button> */}
            </div>
          </div>
        )}
      </nav>

      {/* ── Page content ── */}
      <main style={{ flex: 1, paddingTop: 64 }}>
        {children}
      </main>

      {/* ── Footer ── */}
      <Footer navigate={navigate} />
    </div>
  );
}

/* shared footer extracted so both layouts can use it */
export function Footer({ navigate }: { navigate: (path: string) => void }) {
  return (
    <footer className="gl-footer">
      <div className="gl-footer-inner">
        <div className="gl-footer-grid">

          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <div className="gl-logo-mark"><span>CDSH</span></div>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)' }}>
                CDSH
              </span>
            </div>
            <p className="gl-footer-brand-desc">
              Empowering students through career development and sustainability initiatives.
            </p>
          </div>

          {/* Platform */}
          <div>
            <p className="gl-footer-col-title">Platform</p>
            <ul className="gl-footer-links">
              <li><button className="gl-footer-link" onClick={() => navigate('/')}>Home</button></li>
              <li><button className="gl-footer-link" onClick={() => navigate('/opportunities')}>Opportunities</button></li>
              <li><button className="gl-footer-link" onClick={() => navigate('/events')}>Events</button></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <p className="gl-footer-col-title">Account</p>
            <ul className="gl-footer-links">
              <li><button className="gl-footer-link" onClick={() => navigate('/student/login')}>Sign In</button></li>
              <li><button className="gl-footer-link" onClick={() => navigate('/student/signup')}>Create Account</button></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <p className="gl-footer-col-title">Legal</p>
            <ul className="gl-footer-links">
              <li><button className="gl-footer-link">Privacy Policy</button></li>
              <li><button className="gl-footer-link">Terms of Service</button></li>
            </ul>
          </div>
        </div>

        <div className="gl-footer-bottom">
          <p className="gl-footer-copy">© 2026 Career Development &amp; Sustainability Hub. All rights reserved.</p>
          <div className="gl-footer-social">
            <button className="gl-footer-social-btn">Twitter</button>
            <button className="gl-footer-social-btn">LinkedIn</button>
            <button className="gl-footer-social-btn">Facebook</button>
          </div>
        </div>
      </div>
    </footer>
  );
}