import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Menu, X, LogIn, UserPlus, Briefcase, Calendar, Home } from 'lucide-react';
import { Footer } from './GuestLayout';
import './Guest.css';

interface GuestLayoutHomeProps {
  children: React.ReactNode;
}

export default function GuestLayoutHome({ children }: GuestLayoutHomeProps) {
  const [, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navItems = [
    { label: 'Home',          href: '/',              icon: Home      },
    { label: 'Opportunities', href: '/opportunities', icon: Briefcase },
    { label: 'Events',        href: '/events',        icon: Calendar  },
  ];

  const isLight = !scrolled; // transparent on hero → use light text

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* ── Navbar ── */}
      <nav className={`gl-nav ${scrolled ? 'gl-nav-solid' : 'gl-nav-transparent'}`}>
        <div className="gl-nav-inner">

          {/* Logo */}
          <button className="gl-logo-btn" onClick={() => navigate('/')}>
            <div className="gl-logo-mark"><span>CDSH</span></div>
            <span className={`gl-logo-name ${isLight ? 'gl-logo-name-light' : 'gl-logo-name-dark'}`}>
              Career Development &amp; Sustainability Hub
            </span>
          </button>

          {/* Desktop nav */}
          <div className="gl-nav-links">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  className={`gl-nav-link ${isLight ? 'gl-nav-link-light' : 'gl-nav-link-dark'}`}
                  onClick={() => navigate(item.href)}
                >
                  <Icon size={15} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Auth + mobile toggle */}
          <div className="gl-nav-actions">
            <button
              className={`gl-btn-signin gl-nav-auth-desktop ${isLight ? 'gl-btn-signin-light' : 'gl-btn-signin-dark'}`}
              onClick={() => navigate('/student/login')}
            >
              <LogIn size={14} />Sign In
            </button>
            {/* <button className="gl-btn-signup gl-nav-auth-desktop" onClick={() => navigate('/student/signup')}>
              <UserPlus size={14} />Sign Up
            </button> */}
            <button
              className={`gl-mobile-toggle ${isLight ? 'gl-mobile-toggle-light' : 'gl-mobile-toggle-dark'}`}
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
                  onClick={() => { navigate(item.href); setMobileMenuOpen(false); }}>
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

      {/* ── Page content (no top padding – hero fills viewport) ── */}
      <main style={{ flex: 1 }}>
        {children}
      </main>

      <Footer navigate={navigate} />
    </div>
  );
}