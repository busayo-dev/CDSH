import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'wouter';
import StudentLayout from '@/components/StudentLayout';
import { studentDashboardAPI, studentProfileAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Briefcase,
  Calendar,
  CheckCircle,
  Clock,
  TrendingUp,
  ArrowRight,
  Award,
  Sparkles,
  CheckCircle2,
  LayoutDashboard,
  ChevronRight,
  Activity,
  User,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './StudentDashboard.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */
interface DashboardStats {
  total_applications: number;
  pending_applications: number;
  accepted_applications: number;
  rejected_applications: number;
  total_events_registered: number;
  total_achievements: number;
  profile_completion: number;
}

interface RecentActivity {
  id: number;
  type: 'application' | 'achievement' | 'event';
  title: string;
  timestamp: string;
  status?: string;
}

interface StudentProfileData {
  profile_completion_score: number;
  [key: string]: any;
}

/* ─── Constants ──────────────────────────────────────────────────────────────── */
const EMPTY_STATS: DashboardStats = {
  total_applications: 0,
  pending_applications: 0,
  accepted_applications: 0,
  rejected_applications: 0,
  total_events_registered: 0,
  total_achievements: 0,
  profile_completion: 0,
};

/* ─── Helpers (same logic as StudentProfile page) ────────────────────────────── */
const formatDate = (value?: string) => {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const getProfileCompletion = (statsPayload: any): number => {
  if (typeof statsPayload?.profile_completion === 'number') {
    return Math.max(0, Math.min(100, statsPayload.profile_completion));
  }
  const totalSignals = 4;
  let completedSignals = 0;
  if ((statsPayload?.overview?.total_applications ?? statsPayload?.total_applications ?? 0) > 0) completedSignals += 1;
  if ((statsPayload?.overview?.total_events ?? statsPayload?.total_events_registered ?? 0) > 0) completedSignals += 1;
  if ((statsPayload?.overview?.total_achievements ?? statsPayload?.total_achievements ?? 0) > 0) completedSignals += 1;
  if ((statsPayload?.sustainability?.activities_count ?? 0) > 0) completedSignals += 1;
  return Math.round((completedSignals / totalSignals) * 100);
};

const normalizeStats = (statsPayload: any): DashboardStats => {
  if (!statsPayload || typeof statsPayload !== 'object') return EMPTY_STATS;
  const overview = statsPayload.overview ?? {};
  const applications = statsPayload.applications ?? {};
  return {
    total_applications: statsPayload.total_applications ?? overview.total_applications ?? 0,
    pending_applications: statsPayload.pending_applications ?? applications.pending ?? 0,
    accepted_applications: statsPayload.accepted_applications ?? applications.accepted ?? 0,
    rejected_applications: statsPayload.rejected_applications ?? applications.rejected ?? 0,
    total_events_registered: statsPayload.total_events_registered ?? overview.total_events ?? statsPayload.total_events ?? 0,
    total_achievements: statsPayload.total_achievements ?? overview.total_achievements ?? 0,
    profile_completion: getProfileCompletion(statsPayload),
  };
};

const normalizeActivity = (activityPayload: any): RecentActivity[] => {
  if (Array.isArray(activityPayload)) return activityPayload;
  if (!activityPayload || typeof activityPayload !== 'object') return [];
  const applications = Array.isArray(activityPayload.recent_applications)
    ? activityPayload.recent_applications.map((a: any) => ({
        id: a.id, type: 'application' as const,
        title: a.opportunity_title, timestamp: a.timestamp ?? a.date, status: a.status,
      }))
    : [];
  const achievements = Array.isArray(activityPayload.recent_achievements)
    ? activityPayload.recent_achievements.map((a: any) => ({
        id: a.id, type: 'achievement' as const,
        title: a.achievement_name, timestamp: a.timestamp ?? a.date,
      }))
    : [];
  const events = Array.isArray(activityPayload.recent_events)
    ? activityPayload.recent_events.map((a: any) => ({
        id: a.id, type: 'event' as const,
        title: a.event_title, timestamp: a.timestamp ?? a.date, status: a.status,
      }))
    : [];
  return [...applications, ...achievements, ...events]
    .filter((a) => a.title && a.timestamp)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

const buildChartData = (recentActivity: RecentActivity[]) => {
  const monthMap = new Map<string, { month: string; applications: number; achievements: number }>();
  recentActivity.forEach((activity) => {
    const date = new Date(activity.timestamp);
    if (Number.isNaN(date.getTime())) return;
    const month = date.toLocaleDateString(undefined, { month: 'short' });
    const current = monthMap.get(month) ?? { month, applications: 0, achievements: 0 };
    if (activity.type === 'application') current.applications += 1;
    if (activity.type === 'achievement') current.achievements += 1;
    monthMap.set(month, current);
  });
  return Array.from(monthMap.values());
};

/* ─── Component ──────────────────────────────────────────────────────────────── */
export default function StudentDashboard() {
  const [, navigate] = useLocation();
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [profile, setProfile] = useState<StudentProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, activityRes, profileRes] = await Promise.all([
        studentDashboardAPI.getStats(),
        studentDashboardAPI.getRecentActivity(),
        studentProfileAPI.getProfile(), // same API call as StudentProfile page
      ]);
      setStats(normalizeStats(statsRes.data));
      setRecentActivity(normalizeActivity(activityRes.data));
      setProfile(profileRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const applicationStats = [
    { name: 'Pending',  value: stats.pending_applications,  color: '#c97c2a' },
    { name: 'Accepted', value: stats.accepted_applications, color: '#2d7a4a' },
    { name: 'Rejected', value: stats.rejected_applications, color: '#a8463a' },
  ];

  const chartData = useMemo(() => {
    const recentChartData = buildChartData(recentActivity);
    if (recentChartData.length > 0) return recentChartData;
    return [{ month: 'Current', applications: stats.total_applications, achievements: stats.total_achievements }];
  }, [recentActivity, stats.total_applications, stats.total_achievements]);

  // Sourced from studentProfileAPI.getProfile() — same field as StudentProfile page
  const pct = profile?.profile_completion_score ?? 0;

  if (isLoading) {
    return (
      <StudentLayout>
        <div className="sd-loader sd-root">
          <span className="sd-loader-dot" />
          <span className="sd-loader-dot" />
          <span className="sd-loader-dot" />
          <p style={{ color: 'var(--ink-faint)', fontSize: '0.875rem', marginTop: 8 }}>
            Loading your dashboard…
          </p>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="sd-root" style={{ maxWidth: 960, margin: '0 auto', padding: '32px 20px 64px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* ── Page heading ── */}
        <div className="sd-a" style={{ marginBottom: 4 }}>
          <p style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--amber)', marginBottom: 6 }}>
            Overview
          </p>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '2rem', fontWeight: 700, color: 'var(--ink)', margin: 0, lineHeight: 1.1 }}>
            Student Dashboard
          </h1>
        </div>

        {/* ── Hero banner ── */}
        <div className="sd-hero sd-a sd-a1">
          <div className="sd-hero-grain" />
          <div className="sd-hero-inner sd-hero-layout">
            <div className="sd-hero-left">
              <div className="sd-hero-eyebrow">
                <LayoutDashboard size={11} />
                Your Progress
              </div>
              <h2 className="sd-hero-title">Welcome back to<br />your student hub</h2>
              <p className="sd-hero-sub">
                Monitor applications, track events, and stay on top of your achievements — all in one place.
              </p>
            </div>
            <div className="sd-hero-stats">
              <div className="sd-hero-stat">
                <div className="sd-hero-stat-label">Accepted</div>
                <div className="sd-hero-stat-value accent">{stats.accepted_applications}</div>
              </div>
              <div className="sd-hero-stat">
                <div className="sd-hero-stat-label">Achievements</div>
                <div className="sd-hero-stat-value">{stats.total_achievements}</div>
              </div>
              <div className="sd-hero-stat">
                <div className="sd-hero-stat-label">Events</div>
                <div className="sd-hero-stat-value">{stats.total_events_registered}</div>
              </div>
              <div className="sd-hero-stat">
                <div className="sd-hero-stat-label">Profile</div>
                <div className="sd-hero-stat-value accent">{pct}%</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Stat cards ── */}
        <div className="sd-stat-grid sd-a sd-a2">
          {[
            { label: 'Total Applications', value: stats.total_applications,      icon: <Briefcase size={16} />, cls: 'blue',   color: 'blue'   },
            { label: 'Pending Review',     value: stats.pending_applications,    icon: <Clock size={16} />,     cls: 'amber',  color: 'amber'  },
            { label: 'Accepted',           value: stats.accepted_applications,   icon: <CheckCircle size={16} />, cls: 'green', color: 'green'  },
            { label: 'Events Registered',  value: stats.total_events_registered, icon: <Calendar size={16} />,  cls: 'purple', color: 'purple' },
            { label: 'Achievements',       value: stats.total_achievements,      icon: <Award size={16} />,     cls: 'rose',   color: 'rose'   },
          ].map((s) => (
            <div key={s.label} className={`sd-stat-card c-${s.cls}`}>
              <div className={`sd-stat-icon ${s.color}`}>{s.icon}</div>
              <div className="sd-stat-label">{s.label}</div>
              <div className="sd-stat-value">{s.value}</div>
            </div>
          ))}
        </div>

        {/* ── Charts row ── */}
        <div className="sd-a sd-a3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="sd-chart-card" style={{ minWidth: 0 }}>
            <h3 className="sd-chart-title">
              <span className="sd-chart-title-dot" />
              Application Status
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={applicationStats}
                  cx="50%" cy="50%"
                  outerRadius={80} innerRadius={44}
                  paddingAngle={3}
                  dataKey="value"
                  labelLine={false}
                  label={({ name, value }) => (value > 0 ? `${name}: ${value}` : '')}
                >
                  {applicationStats.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    fontFamily: 'DM Sans, sans-serif', fontSize: 12,
                    borderRadius: 10, border: '1px solid rgba(26,23,20,0.1)',
                    boxShadow: '0 4px 12px rgba(26,23,20,0.1)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="sd-chart-card" style={{ minWidth: 0 }}>
            <h3 className="sd-chart-title">
              <span className="sd-chart-title-dot" style={{ background: 'var(--teal)' }} />
              Activity Trend
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} barGap={4} barCategoryGap="35%">
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    fontFamily: 'DM Sans, sans-serif', fontSize: 12,
                    borderRadius: 10, border: '1px solid rgba(26,23,20,0.1)',
                    boxShadow: '0 4px 12px rgba(26,23,20,0.1)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'DM Sans, sans-serif', paddingTop: 8 }} />
                <Bar dataKey="applications" fill="#c97c2a" radius={[5, 5, 0, 0]} name="Applications" />
                <Bar dataKey="achievements"  fill="#2a7c7c" radius={[5, 5, 0, 0]} name="Achievements" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Profile Completion ── */}
        <div className="sd-completion-card sd-a sd-a4">
          <div className="sd-completion-inner">
            <div className="sd-completion-header">
              <div>
                <h3 className="sd-completion-title">
                  {pct === 100
                    ? <><CheckCircle2 size={15} style={{ color: 'var(--amber)' }} /> Profile Complete</>
                    : <><Sparkles size={15} style={{ color: 'var(--amber)' }} /> Complete Your Profile</>
                  }
                </h3>
                <p className="sd-completion-sub">
                  {pct === 100
                    ? 'Your profile is fully complete — great work!'
                    : `${100 - pct}% remaining to unlock all opportunities`}
                </p>
              </div>
              <div className="sd-completion-pct">{pct}%</div>
            </div>

            <div className="sd-completion-bar-bg">
              <div className="sd-completion-bar-fill" style={{ width: `${pct}%` }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              {pct < 100 && (
                <button className="sd-completion-cta" onClick={() => navigate('/student/profile')}>
                  Complete Profile
                  <ArrowRight size={13} />
                </button>
              )}
              <button className="sd-completion-view-profile" onClick={() => navigate('/student/profile')}>
                <User size={13} />
                View Profile
              </button>
            </div>
          </div>
        </div>

        {/* ── Recent Activity ── */}
        <div className="sd-activity-card sd-a sd-a5">
          <div className="sd-activity-header">
            <h3 className="sd-activity-title">
              <Activity size={15} style={{ color: 'var(--amber)' }} />
              Recent Activity
            </h3>
            <button className="sd-activity-view-all" onClick={() => navigate('/student/opportunities')}>
              View all <ChevronRight size={13} />
            </button>
          </div>

          {recentActivity.length === 0 ? (
            <p className="sd-empty">No activity yet — start applying to opportunities!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {recentActivity.slice(0, 6).map((activity, idx) => (
                <React.Fragment key={`${activity.type}-${activity.id}`}>
                  {idx > 0 && <div className="sd-divider" />}
                  <div className="sd-activity-row">
                    <div className={`sd-activity-icon ${activity.type === 'application' ? 'app' : activity.type === 'achievement' ? 'ach' : 'evt'}`}>
                      {activity.type === 'application'
                        ? <Briefcase size={16} />
                        : activity.type === 'achievement'
                        ? <Award size={16} />
                        : <Calendar size={16} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="sd-activity-name">{activity.title}</div>
                      <div className="sd-activity-date">{formatDate(activity.timestamp)}</div>
                    </div>
                    {activity.status && (
                      <span className={`sd-status-pill ${activity.status}`}>
                        {activity.status}
                      </span>
                    )}
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* ── Quick Actions ── */}
        <div className="sd-action-grid sd-a sd-a6">
          {[
            {
              path: '/student/opportunities',
              icon: <Briefcase size={18} />,
              iconCls: 'blue', iconBg: '#eff6ff', iconColor: '#3b82f6',
              title: 'Browse Opportunities',
              desc: 'Explore career and sustainability opportunities',
            },
            {
              path: '/student/events',
              icon: <Calendar size={18} />,
              iconCls: 'purple', iconBg: 'var(--purple-light)', iconColor: 'var(--purple)',
              title: 'Upcoming Events',
              desc: 'Register for networking and learning events',
            },
            {
              path: '/student/achievements',
              icon: <TrendingUp size={18} />,
              iconCls: 'amber', iconBg: 'var(--amber-subtle)', iconColor: 'var(--amber)',
              title: 'Your Achievements',
              desc: 'View badges and track your accomplishments',
            },
          ].map((a) => (
            <div key={a.path} className="sd-action-card" onClick={() => navigate(a.path)}>
              <div className={`sd-action-icon ${a.iconCls}`} style={{ background: a.iconBg, color: a.iconColor }}>
                {a.icon}
              </div>
              <div className="sd-action-title">{a.title}</div>
              <p className="sd-action-desc">{a.desc}</p>
              <ArrowRight size={15} className="sd-action-arrow" />
            </div>
          ))}
        </div>

      </div>
    </StudentLayout>
  );
}