import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  Trophy,
  Bell,
  Menu,
  X,
  LogOut,
  User,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { studentNotificationsAPI } from '@/lib/api';
import { toast } from 'sonner';
import './Studentlayout.css';

interface StudentLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: 'Dashboard',     icon: LayoutDashboard, href: '/student/dashboard' },
  { label: 'Opportunities', icon: Briefcase,        href: '/student/opportunities' },
  { label: 'Events',        icon: Calendar,         href: '/student/events' },
  { label: 'Achievements',  icon: Trophy,           href: '/student/achievements' },
  { label: 'Notifications', icon: Bell,             href: '/student/notifications' },
];

export default function StudentLayout({ children }: StudentLayoutProps) {
  const { user, logout } = useAuth();
  const [location, navigate] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const profileRef = useRef<HTMLDivElement>(null);

  /* ── load notification count ── */
  useEffect(() => {
    loadUnreadCount();
  }, []);

  const loadUnreadCount = async () => {
    try {
      const res = await studentNotificationsAPI.getUnreadCount();
      setUnreadCount(res.data?.unread_count ?? 0);
    } catch {
      // silently ignore
    }
  };

  /* ── close profile dropdown on outside click ── */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* ── close mobile sidebar on navigation ── */
  const handleNav = (href: string) => {
    navigate(href);
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const isActive = (href: string) => location === href || location.startsWith(href + '/');

  return (
    <div className="sl-root">

      {/* ══════════════ SIDEBAR ══════════════ */}
      <aside className={`sl-sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}>

        {/* Header / brand */}
        <div className="sl-sidebar-header">
          <div className="sl-brand">
            <div className="sl-brand-mark">CDSH</div>
            {!collapsed && (
              <div className="sl-brand-text">
                <span className="sl-brand-name">CDSH</span>
                <span className="sl-brand-sub">Student Portal</span>
              </div>
            )}
          </div>
          <button
            className="sl-collapse-btn"
            onClick={() => { setCollapsed((c) => !c); setMobileOpen(false); }}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="sl-nav">
          {!collapsed && (
            <div className="sl-nav-section-label">Menu</div>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isNotif = item.href === '/student/notifications';
            const active = isActive(item.href);
            return (
              <button
                key={item.href}
                className={`sl-nav-item${active ? ' active' : ''}`}
                onClick={() => handleNav(item.href)}
                title={collapsed ? item.label : undefined}
              >
                <span className="sl-nav-icon">
                  <Icon size={18} />
                  {isNotif && unreadCount > 0 && (
                    <span className="sl-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
                  )}
                </span>
                <span className="sl-nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer / user */}
        <div className="sl-sidebar-footer" ref={profileRef}>
          {/* Profile dropdown (above the button) */}
          {profileOpen && !collapsed && (
            <div className="sl-profile-dropdown">
              <button
                className="sl-dropdown-item"
                onClick={() => { handleNav('/student/profile'); setProfileOpen(false); }}
              >
                <User size={14} />
                View Profile
              </button>
              <div className="sl-dropdown-sep" />
              <button className="sl-dropdown-item danger" onClick={handleLogout}>
                <LogOut size={14} />
                Log Out
              </button>
            </div>
          )}

          <button
            className="sl-user-btn"
            onClick={() => !collapsed && setProfileOpen((p) => !p)}
            title={collapsed ? user?.full_name : undefined}
          >
            <img
              src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.full_name || 'Student')}&background=1a1714&color=c97c2a&size=64`}
              alt={user?.full_name}
              className="sl-avatar"
            />
            <div className="sl-user-info">
              <span className="sl-user-name">{user?.full_name}</span>
              <span className="sl-user-email">{user?.email}</span>
            </div>
            <ChevronDown
              size={14}
              className={`sl-user-chevron${profileOpen ? ' open' : ''}`}
            />
          </button>

          {/* collapsed logout icon */}
          {collapsed && (
            <button
              className="sl-nav-item"
              onClick={handleLogout}
              title="Log Out"
              style={{ color: '#f87171', marginTop: 4 }}
            >
              <span className="sl-nav-icon"><LogOut size={18} /></span>
              <span className="sl-nav-label">Log Out</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="sl-overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* ══════════════ MAIN ══════════════ */}
      <main className={`sl-main${collapsed ? ' sidebar-collapsed' : ''}`}>

        {/* Topbar */}
        <header className="sl-topbar">
          <div className="sl-topbar-left">
            {/* Mobile hamburger */}
            <button
              className="sl-mobile-menu-btn"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Open menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <div className="sl-topbar-right">
            {/* Notifications bell */}
            <button
              className="sl-topbar-icon-btn"
              onClick={() => handleNav('/student/notifications')}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="sl-topbar-notif-dot">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {/* Profile avatar shortcut */}
            <button
              className="sl-topbar-icon-btn"
              onClick={() => handleNav('/student/profile')}
              aria-label="Profile"
              style={{ borderRadius: '50%', overflow: 'hidden', width: 34, height: 34, padding: 0 }}
            >
              <img
                src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.full_name || 'Student')}&background=1a1714&color=c97c2a&size=64`}
                alt={user?.full_name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="sl-content">
          {children}
        </div>
      </main>

    </div>
  );
}