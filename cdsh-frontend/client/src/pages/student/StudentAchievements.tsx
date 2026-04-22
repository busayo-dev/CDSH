import React, { useEffect, useMemo, useState } from 'react';
import StudentLayout from '@/components/StudentLayout';
import { getIconComponent } from '@/lib/iconUtils';
import { studentAchievementsAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Loader2,
  Printer,
  Trophy,
  Star,
  Award,
  Sparkles,
  Target,
  Lock,
  CheckCircle,
} from 'lucide-react';
import './StudentAchievements.css';

interface Achievement {
  id: number;
  name: string;
  description: string;
  badge_icon: string;
  criteria_type: string | null;
  criteria_value: number | null;
  earned_date?: string | null;
  progress?: number;
  is_earned?: boolean;
}

const formatDate = (value?: string | null) => {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? '—'
    : parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const getCriteriaLabel = (criteriaType: string | null) => {
  if (!criteriaType) return 'Manual Award';
  switch (criteriaType) {
    case 'applications': return 'Applications';
    case 'events':       return 'Events Attended';
    case 'sustainability': return 'Sustainability';
    default:             return criteriaType;
  }
};

/* ─── Helper: escape HTML for print window ───────────────────────────────────── */
function escapeHtml(text: string): string {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

function getIconSvgString(iconName?: string | null): string {
  const iconMap: Record<string, string> = {
    Trophy: '🏆', Medal: '🥇', Award: '🎖️', Star: '⭐', Shield: '🛡️',
    Crown: '👑', BadgeCheck: '✓', Sparkles: '✨', GraduationCap: '🎓',
    Lightbulb: '💡', Gift: '🎁', Ribbon: '🎀',
  };
  return iconMap[iconName || 'Trophy'] || '🏆';
}

/* ─── Main Component ──────────────────────────────────────────────────────────── */
export default function StudentAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => { fetchAchievements(); }, []);

  const fetchAchievements = async () => {
    try {
      const response = await studentAchievementsAPI.getAll();
      setAchievements(Array.isArray(response.data) ? response.data : []);
    } catch {
      toast.error('Failed to load achievements');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    const earned = achievements.filter((a) => a.earned_date);
    if (earned.length === 0) { toast.error('No earned achievements to print'); return; }

    setIsPrinting(true);
    const w = window.open('', '_blank');
    if (!w) { toast.error('Please allow pop-ups to print achievements'); setIsPrinting(false); return; }

    const cardsHtml = earned.map((a) => `
      <div class="ac">
        <div class="ac-icon">${getIconSvgString(a.badge_icon)}</div>
        <div class="ac-body">
          <h3>${escapeHtml(a.name)}</h3>
          <p>${escapeHtml(a.description)}</p>
          <div class="ac-meta">
            <span><b>Criteria:</b> ${escapeHtml(getCriteriaLabel(a.criteria_type))}</span>
            <span><b>Earned:</b> ${formatDate(a.earned_date)}</span>
          </div>
        </div>
      </div>`).join('');

    w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
      <title>My Achievements</title>
      <style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{font-family:'DM Sans',system-ui,sans-serif;background:#faf8f4;padding:40px 24px;color:#1a1714}
        h1{font-family:'Playfair Display',Georgia,serif;font-size:28px;font-weight:600;color:#1a1714;margin-bottom:6px}
        .header{text-align:center;margin-bottom:48px;padding-bottom:24px;border-bottom:2px solid #c97c2a}
        .header p{font-size:13px;color:#6b6560;margin-top:4px}
        .header .date{font-size:11px;color:#b5b0aa;margin-top:10px}
        .container{max-width:800px;margin:0 auto;display:flex;flex-direction:column;gap:20px}
        .ac{background:#fff;border:1px solid rgba(26,23,20,.08);border-radius:14px;padding:24px;display:flex;gap:20px;page-break-inside:avoid}
        .ac-icon{flex-shrink:0;width:64px;height:64px;border-radius:12px;background:linear-gradient(135deg,#c97c2a,#e8a44a);display:flex;align-items:center;justify-content:center;font-size:32px}
        .ac-body{flex:1}
        h3{font-family:'Playfair Display',Georgia,serif;font-size:16px;font-weight:600;color:#1a1714;margin-bottom:6px}
        p{font-size:13px;color:#6b6560;line-height:1.6;margin-bottom:10px}
        .ac-meta{display:flex;gap:20px;font-size:12px;flex-wrap:wrap}
        .ac-meta b{color:#1a1714}
        @media print{body{background:#fff;padding:0}.ac{box-shadow:none}}
      </style>
    </head><body>
      <div class="header">
        <h1>My Achievements</h1>
        <p>A record of accomplishments and recognition</p>
        <p class="date">Printed on ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
      <div class="container">${cardsHtml}</div>
    </body></html>`);
    w.document.close();
    setTimeout(() => { w.print(); setIsPrinting(false); }, 300);
  };

  const earnedAchievements = useMemo(() => achievements.filter((a) => a.earned_date), [achievements]);
  const lockedAchievements = useMemo(() => achievements.filter((a) => !a.earned_date), [achievements]);
  const completionRate = achievements.length
    ? Math.round((earnedAchievements.length / achievements.length) * 100)
    : 0;

  /* ── Loading ── */
  if (isLoading) {
    return (
      <StudentLayout>
        <div className="sa-loader">
          <div className="sa-loader-dots">
            <span className="sa-loader-dot" />
            <span className="sa-loader-dot" />
            <span className="sa-loader-dot" />
          </div>
          <span style={{ fontSize: '0.875rem', color: 'var(--ink-muted)' }}>Loading achievements…</span>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="sa-root">

        {/* ── Hero ── */}
        <div className="sa-hero sa-animate">
          <div className="sa-hero-grain" />
          <div className="sa-hero-inner">
            <div>
              <div className="sa-hero-label">
                <Sparkles size={13} />
                Achievement Centre
              </div>
              <h1 className="sa-hero-title">Track every milestone you earn</h1>
              <p className="sa-hero-subtitle">
                View earned badges, monitor your progress toward locked achievements, and keep a printable record of your accomplishments.
              </p>
            </div>
            <button
              className="sa-print-btn"
              onClick={handlePrint}
              disabled={isPrinting || earnedAchievements.length === 0}
            >
              {isPrinting
                ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />Printing…</>
                : <><Printer size={15} />Print Achievements</>}
            </button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="sa-stats-grid sa-animate sa-animate-d1">
          <div className="sa-stat-card">
            <div>
              <p className="sa-stat-label">Earned</p>
              <p className="sa-stat-value">{earnedAchievements.length}</p>
            </div>
            <div className="sa-stat-icon sa-stat-icon-amber"><Trophy size={22} /></div>
          </div>
          <div className="sa-stat-card">
            <div>
              <p className="sa-stat-label">Available</p>
              <p className="sa-stat-value">{achievements.length}</p>
            </div>
            <div className="sa-stat-icon sa-stat-icon-teal"><Award size={22} /></div>
          </div>
          <div className="sa-stat-card">
            <div>
              <p className="sa-stat-label">Completion</p>
              <p className="sa-stat-value">{completionRate}%</p>
            </div>
            <div className="sa-stat-icon sa-stat-icon-green"><Star size={22} /></div>
          </div>
        </div>

        {/* ── Earned Achievements ── */}
        {earnedAchievements.length === 0 ? (
          <div className="sa-empty sa-animate sa-animate-d2">
            <div className="sa-empty-icon"><Trophy size={24} /></div>
            <p className="sa-empty-title">No achievements earned yet</p>
            <p className="sa-empty-text">
              Start applying for opportunities and engaging with events to unlock your first achievement.
            </p>
          </div>
        ) : (
          <div style={{ marginBottom: 36 }}>
            <div className="sa-section-heading">
              <h2 className="sa-section-title">Earned Achievements</h2>
              <p className="sa-section-sub">Your completed badges and award history.</p>
            </div>
            <div className="sa-grid">
              {earnedAchievements.map((achievement, i) => {
                const IconComponent = getIconComponent(achievement.badge_icon);
                return (
                  <div key={achievement.id} className={`sa-earned-card sa-animate sa-animate-d${Math.min(i + 1, 4) as 1|2|3|4}`}>
                    <div className="sa-earned-card-top">
                      <div className="sa-icon-ring">
                        <div className="sa-icon-ring-inner">
                          <IconComponent size={24} />
                        </div>
                      </div>
                      <span className="sa-earned-badge"><CheckCircle size={11} />Earned</span>
                    </div>
                    <div>
                      <h3 className="sa-earned-name">{achievement.name}</h3>
                    </div>
                    <p className="sa-earned-desc">{achievement.description}</p>
                    <div className="sa-earned-meta-grid">
                      <div className="sa-earned-meta-cell">
                        <p className="sa-earned-meta-label">Criteria</p>
                        <p className="sa-earned-meta-value">{getCriteriaLabel(achievement.criteria_type)}</p>
                      </div>
                      <div className="sa-earned-meta-cell">
                        <p className="sa-earned-meta-label">Earned On</p>
                        <p className="sa-earned-meta-value">{formatDate(achievement.earned_date)}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── In Progress ── */}
        {lockedAchievements.length > 0 && (
          <div>
            <div className="sa-section-heading">
              <h2 className="sa-section-title">In Progress</h2>
              <p className="sa-section-sub">See how close you are to each remaining achievement.</p>
            </div>
            <div className="sa-grid">
              {lockedAchievements.map((achievement, i) => {
                const IconComponent = getIconComponent(achievement.badge_icon);
                const progress = achievement.progress ?? 0;
                const hasGoal = !!achievement.criteria_value && achievement.criteria_value > 0;
                const pct = hasGoal
                  ? Math.min((progress / achievement.criteria_value!) * 100, 100)
                  : 0;

                return (
                  <div key={achievement.id} className={`sa-locked-card sa-animate sa-animate-d${Math.min(i + 1, 4) as 1|2|3|4}`}>
                    <div className="sa-locked-card-top">
                      <div className="sa-icon-locked">
                        <IconComponent size={24} />
                      </div>
                      <span className="sa-locked-badge"><Lock size={10} />Locked</span>
                    </div>
                    <h3 className="sa-locked-name">{achievement.name}</h3>
                    <p className="sa-locked-desc">{achievement.description}</p>

                    {hasGoal ? (
                      <div className="sa-progress-block">
                        <div className="sa-progress-row">
                          <span className="sa-progress-label">
                            <Target size={13} />
                            {getCriteriaLabel(achievement.criteria_type)}
                          </span>
                          <span className="sa-progress-count">
                            {progress} / {achievement.criteria_value}
                          </span>
                        </div>
                        <div className="sa-progress-bar-bg">
                          <div className="sa-progress-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    ) : (
                      <div className="sa-manual-block">
                        <strong>Manual Award</strong> — Awarded by admins at their discretion.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </StudentLayout>
  );
}