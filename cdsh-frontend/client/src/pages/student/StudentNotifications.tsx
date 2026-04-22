import React, { useEffect, useMemo, useState } from 'react';
import StudentLayout from '@/components/StudentLayout';
import { studentNotificationsAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  Bell,
  Briefcase,
  Calendar,
  Award,
  MessageSquare,
  Info,
  CheckCheck,
} from 'lucide-react';
import './StudentNotifications.css';

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type?: string;
  is_read?: boolean;
  read?: boolean;
  created_at: string;
}

const formatDateTime = (value: string) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const normalizeNotification = (n: NotificationItem) => ({
  ...n,
  type: n.type || 'info',
  read: n.read ?? n.is_read ?? false,
});

/* ─── Per-type config ────────────────────────────────────────────────────────── */
type NotifType = 'success' | 'alert' | 'achievement' | 'application' | 'event' | 'message' | 'info';

const TYPE_CONFIG: Record<NotifType, { Icon: React.ElementType; bubbleCls: string; badgeCls: string; label: string }> = {
  success:     { Icon: CheckCircle,   bubbleCls: 'sn-icon-success',     badgeCls: 'sn-badge-success',     label: 'Success'     },
  alert:       { Icon: AlertCircle,   bubbleCls: 'sn-icon-alert',       badgeCls: 'sn-badge-alert',       label: 'Alert'       },
  achievement: { Icon: Award,         bubbleCls: 'sn-icon-achievement',  badgeCls: 'sn-badge-achievement', label: 'Achievement' },
  application: { Icon: Briefcase,     bubbleCls: 'sn-icon-application',  badgeCls: 'sn-badge-application', label: 'Application' },
  event:       { Icon: Calendar,      bubbleCls: 'sn-icon-event',        badgeCls: 'sn-badge-event',       label: 'Event'       },
  message:     { Icon: MessageSquare, bubbleCls: 'sn-icon-message',      badgeCls: 'sn-badge-message',     label: 'Message'     },
  info:        { Icon: Info,          bubbleCls: 'sn-icon-info',         badgeCls: 'sn-badge-info',        label: 'Info'        },
};

const getTypeConfig = (type: string) =>
  TYPE_CONFIG[type as NotifType] ?? TYPE_CONFIG.info;

/* ─── Main Component ──────────────────────────────────────────────────────────── */
export default function StudentNotifications() {
  const [notifications, setNotifications] = useState<ReturnType<typeof normalizeNotification>[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [markingId, setMarkingId] = useState<number | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    try {
      const response = await studentNotificationsAPI.getAll();
      const data = Array.isArray(response.data) ? response.data.map(normalizeNotification) : [];
      setNotifications(data);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    setMarkingId(id);
    try {
      await studentNotificationsAPI.markAsRead(id);
      setNotifications((cur) =>
        cur.map((n) => n.id === id ? { ...n, read: true, is_read: true } : n)
      );
    } catch {
      toast.error('Failed to update notification');
    } finally {
      setMarkingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await studentNotificationsAPI.markAllAsRead();
      setNotifications((cur) => cur.map((n) => ({ ...n, read: true, is_read: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const filteredNotifications = useMemo(() =>
    filterType === 'all'
      ? notifications
      : notifications.filter((n) => n.type === filterType),
    [filterType, notifications]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Build filter options: type → count of all notifications of that type
  const typeOptions = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of notifications) {
      map.set(n.type, (map.get(n.type) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [notifications]);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <StudentLayout>
        <div className="sn-loader">
          <div className="sn-loader-dots">
            <span className="sn-loader-dot" />
            <span className="sn-loader-dot" />
            <span className="sn-loader-dot" />
          </div>
          <span style={{ fontSize: '0.875rem', color: 'var(--ink-muted)' }}>Loading notifications…</span>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="sn-root">

        {/* ── Header row ── */}
        <div className="sn-header-row sn-animate">
          <div>
            <h1 className="sn-page-title">Notifications</h1>
            <p className="sn-page-subtitle">
              Stay updated with applications, achievements, broadcasts, and important account activity.
            </p>
          </div>
          <div className="sn-header-actions">
            <div className="sn-unread-pill">
              <span className="sn-unread-label">Unread</span>
              <span className={`sn-unread-count ${unreadCount > 0 ? 'has-unread' : ''}`}>
                {unreadCount}
              </span>
            </div>
            <button
              className="sn-mark-all-btn"
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={15} />
              Mark All Read
            </button>
          </div>
        </div>

        {/* ── Filter chips ── */}
        <div className="sn-filter-row sn-animate sn-animate-d1">
          <button
            className={`sn-filter-chip ${filterType === 'all' ? 'active' : ''}`}
            onClick={() => setFilterType('all')}
          >
            All
            <span className="sn-filter-chip-count">{notifications.length}</span>
          </button>
          {typeOptions.map(([type, count]) => {
            const { Icon, label } = getTypeConfig(type);
            return (
              <button
                key={type}
                className={`sn-filter-chip ${filterType === type ? 'active' : ''}`}
                onClick={() => setFilterType(type)}
              >
                <Icon size={12} />
                {label}
                <span className="sn-filter-chip-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* ── Notification list ── */}
        {filteredNotifications.length === 0 ? (
          <div className="sn-empty sn-animate sn-animate-d2">
            <div className="sn-empty-icon"><Bell size={24} /></div>
            <p className="sn-empty-title">No notifications found</p>
            <p className="sn-empty-text">
              Notifications will appear here as your applications and achievements are updated.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredNotifications.map((notification, i) => {
              const { Icon, bubbleCls, badgeCls, label } = getTypeConfig(notification.type);
              const isUnread = !notification.read;

              return (
                <div
                  key={notification.id}
                  className={`sn-card ${isUnread ? 'unread' : 'read'} sn-animate sn-animate-d${Math.min(i + 1, 4) as 1|2|3|4}`}
                >
                  <div className="sn-card-inner">
                    {/* Icon bubble */}
                    <div className={`sn-icon-bubble ${bubbleCls}`}>
                      <Icon size={18} />
                    </div>

                    {/* Body */}
                    <div className="sn-card-body">
                      <div className="sn-card-top-row">
                        <div className="sn-card-title-group">
                          <h3 className="sn-card-title">{notification.title}</h3>
                          <span className={`sn-type-badge ${badgeCls}`}>{label}</span>
                          {isUnread && <span className="sn-new-dot">NEW</span>}
                        </div>
                        {isUnread && (
                          <button
                            className="sn-mark-btn"
                            onClick={() => handleMarkAsRead(notification.id)}
                            disabled={markingId === notification.id}
                          >
                            {markingId === notification.id
                              ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
                              : <><CheckCircle size={12} />Mark Read</>}
                          </button>
                        )}
                      </div>

                      <p className="sn-card-message">{notification.message}</p>
                      <p className="sn-card-time">{formatDateTime(notification.created_at)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </StudentLayout>
  );
}