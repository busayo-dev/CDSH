import React, { useEffect, useState, useMemo } from 'react';
import { useLocation } from 'wouter';
import { publicEventsAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Search,
  MapPin,
  Calendar,
  Users,
  ArrowRight,
  AlertCircle,
  Clock,
  X,
} from 'lucide-react';
import GuestLayout from '@/components/GuestLayout';
import Pagination from '@/components/Pagination';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import AuthModal from '@/components/AuthModal';
import './Guestpages.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */
interface Event {
  id: number;
  title: string;
  description: string;
  event_date: string;
  location: string;
  max_participants: number;
  current_participants?: number;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */
function parseEventDate(dateStr: string | undefined | null): Date | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

const fmtDate = (d: Date | null) =>
  d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'TBD';

const fmtTime = (d: Date | null) =>
  d ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD';

function capacityStatus(max: number, current: number): 'available' | 'limited' | 'full' {
  const spots = max - current;
  if (spots <= 0) return 'full';
  if (spots / max <= 0.2) return 'limited';
  return 'available';
}

/* ─── Component ──────────────────────────────────────────────────────────────── */
export default function Events() {
  const [, navigate] = useLocation();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & filter
  const [searchTerm, setSearchTerm] = useState('');
  const [capacityFilter, setCapacityFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showUpcoming, setShowUpcoming] = useState(false);

  // Sort
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Dialogs
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    try {
      const res = await publicEventsAPI.getAll();
      setEvents(res.data);
      setCurrentPage(1);
    } catch {
      toast.error('Failed to load events');
    } finally {
      setIsLoading(false);
    }
  };

  const hasFilters = Boolean(searchTerm || capacityFilter || dateFrom || dateTo || showUpcoming);

  const resetFilters = () => {
    setSearchTerm(''); setCapacityFilter('');
    setDateFrom(''); setDateTo('');
    setShowUpcoming(false); setCurrentPage(1);
  };

  /* ── Filter → Sort → Paginate ── */
  const filtered = useMemo(() => {
    const now = new Date();
    return events.filter((ev) => {
      const q = searchTerm.toLowerCase();
      const searchMatch = !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q);

      const evDate = parseEventDate(ev.event_date);
      const upcomingMatch = !showUpcoming || (evDate ? evDate > now : false);

      let dateMatch = true;
      if (dateFrom) dateMatch = evDate ? evDate >= new Date(dateFrom) : false;
      if (dateTo && dateMatch) dateMatch = evDate ? evDate <= new Date(dateTo) : false;

      const spots = ev.max_participants - (ev.current_participants || 0);
      const capMatch = !capacityFilter ||
        (capacityFilter === 'available' && spots > 0) ||
        (capacityFilter === 'limited' && spots > 0 && spots / ev.max_participants <= 0.2);

      return searchMatch && upcomingMatch && dateMatch && capMatch;
    });
  }, [events, searchTerm, capacityFilter, dateFrom, dateTo, showUpcoming]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const ad = parseEventDate(a.event_date)?.getTime() ?? 0;
      const bd = parseEventDate(b.event_date)?.getTime() ?? 0;
      return sortOrder === 'asc' ? ad - bd : bd - ad;
    });
  }, [filtered, sortOrder]);

  const totalPages = Math.ceil(sorted.length / itemsPerPage);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sorted.slice(start, start + itemsPerPage);
  }, [sorted, currentPage, itemsPerPage]);

  const openDetail = (ev: Event) => { setSelectedEvent(ev); setDetailOpen(true); };

  /* ── Loading ── */
  if (isLoading) {
    return (
      <GuestLayout>
        <div className="gp-loader gp-root">
          <span className="gp-loader-dot" /><span className="gp-loader-dot" /><span className="gp-loader-dot" />
          <p className="gp-loader-text">Loading events…</p>
        </div>
      </GuestLayout>
    );
  }

  const upcomingCount = events.filter((e) => {
    const d = parseEventDate(e.event_date);
    return d && d > new Date();
  }).length;

  return (
    <GuestLayout>
      <div className="gp-root">
        <div className="gp-inner">

          {/* ── Hero ── */}
          <div className="gp-hero">
            <div className="gp-hero-grain" />
            <div className="gp-hero-inner">
              <div>
                <div className="gp-hero-eyebrow">
                  <Calendar size={11} />
                  Networking &amp; Learning
                </div>
                <h1 className="gp-hero-title">Events</h1>
                <p className="gp-hero-sub">
                  Connect with industry professionals and peers at exclusive networking events
                </p>
              </div>
              <div className="gp-hero-count">
                <div className="gp-hero-count-number">{upcomingCount}</div>
                <div className="gp-hero-count-label">Upcoming</div>
              </div>
            </div>
          </div>

          {/* ── Search + Filters ── */}
          <div className="gp-filters">
            {/* Search */}
            <div className="gp-search-row">
              <span className="gp-search-icon"><Search size={16} /></span>
              <input
                className="gp-search-input"
                placeholder="Search by event title or location…"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
              {searchTerm && (
                <button
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-faint)', display: 'flex' }}
                  onClick={() => { setSearchTerm(''); setCurrentPage(1); }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Filter chips */}
            <div className="gp-filters-row">
              <button
                className={`gp-filter-chip${showUpcoming ? ' active' : ''}`}
                onClick={() => { setShowUpcoming(!showUpcoming); setCurrentPage(1); }}
              >
                Upcoming only
              </button>

              <select
                className="gp-filter-select"
                value={capacityFilter}
                onChange={(e) => { setCapacityFilter(e.target.value); setCurrentPage(1); }}
              >
                <option value="">All Capacity</option>
                <option value="available">Spots Available</option>
                <option value="limited">Limited Spots</option>
              </select>

              <input
                type="date"
                className="gp-date-input"
                value={dateFrom}
                title="From date"
                onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--ink-faint)' }}>→</span>
              <input
                type="date"
                className="gp-date-input"
                value={dateTo}
                title="To date"
                onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
              />

              {hasFilters && (
                <button className="gp-filter-reset" onClick={resetFilters}>
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* ── Meta + Sort ── */}
          <div className="gp-meta">
            <p className="gp-meta-text">
              Showing <strong>{filtered.length}</strong> of <strong>{events.length}</strong> events
            </p>
            <div className="gp-sort-row">
              Sort by date:
              <button
                className={`gp-sort-btn active`}
                onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
              >
                {sortOrder === 'asc' ? 'Soonest first ↑' : 'Latest first ↓'}
              </button>
            </div>
          </div>

          {/* ── Grid ── */}
          {paginated.length === 0 ? (
            <div className="gp-empty">
              <div className="gp-empty-icon"><AlertCircle size={22} /></div>
              <p className="gp-empty-title">No events found</p>
              <p className="gp-empty-sub">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="gp-grid">
              {paginated.map((ev) => {
                const evDate = parseEventDate(ev.event_date);
                const isUpcoming = evDate ? evDate > new Date() : false;
                const current = ev.current_participants || 0;
                const spots = ev.max_participants - current;
                const capStatus = capacityStatus(ev.max_participants, current);
                const fillPct = Math.min(100, (current / ev.max_participants) * 100);

                return (
                  <div key={ev.id} className="gp-card">
                    <div className={`gp-card-strip${isUpcoming ? '' : ' past'}`} />
                    <div className="gp-card-body">
                      {/* Top row */}
                      <div className="gp-card-top">
                        <span className={`gp-pill ${isUpcoming ? 'gp-pill-upcoming' : 'gp-pill-past'}`}>
                          {isUpcoming ? 'Upcoming' : 'Past'}
                        </span>
                        <span className={`gp-spots-text ${capStatus}`}>
                          {capStatus === 'full' ? 'Full' : `${spots} spot${spots !== 1 ? 's' : ''} left`}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="gp-card-title">{ev.title}</h3>

                      {/* Description */}
                      <p className="gp-card-desc">{ev.description}</p>

                      {/* Meta */}
                      <div className="gp-card-meta">
                        <div className="gp-meta-row">
                          <Calendar size={13} />
                          {fmtDate(evDate)}
                        </div>
                        <div className="gp-meta-row">
                          <Clock size={13} />
                          {fmtTime(evDate)}
                        </div>
                        <div className="gp-meta-row">
                          <MapPin size={13} />
                          {ev.location || 'TBD'}
                        </div>
                        {/* Capacity bar */}
                        <div className="gp-meta-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%' }}>
                            <Users size={13} style={{ color: 'var(--ink-faint)', flexShrink: 0 }} />
                            <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                              {current} / {ev.max_participants} registered
                            </span>
                          </div>
                          <div className="gp-cap-bar-bg" style={{ marginLeft: 19, width: 'calc(100% - 19px)' }}>
                            <div
                              className={`gp-cap-bar-fill${capStatus === 'limited' ? ' warn' : capStatus === 'full' ? ' full' : ''}`}
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="gp-card-actions">
                        <button className="gp-btn-outline" onClick={() => openDetail(ev)}>
                          Details
                        </button>
                        <button
                          className="gp-btn-primary"
                          disabled={!isUpcoming || capStatus === 'full'}
                          onClick={() => setAuthOpen(true)}
                        >
                          Register <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Pagination ── */}
          {filtered.length > itemsPerPage && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filtered.length}
              itemsPerPage={itemsPerPage}
              onPageChange={(p) => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              onItemsPerPageChange={(n) => { setItemsPerPage(n); setCurrentPage(1); }}
            />
          )}

        </div>
      </div>

      {/* ── Detail Dialog ── */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="p-0 border-0 overflow-hidden max-w-[580px]" style={{ borderRadius: 20, background: 'var(--warm-white)', fontFamily: "'DM Sans', sans-serif" }}>
          {selectedEvent && (() => {
            const evDate = parseEventDate(selectedEvent.event_date);
            const current = selectedEvent.current_participants || 0;
            const spots = selectedEvent.max_participants - current;
            const isUpcoming = evDate ? evDate > new Date() : false;
            return (
              <>
                <div className={`gp-dialog-strip${isUpcoming ? '' : ''}`} style={{ background: isUpcoming ? undefined : 'rgba(26,23,20,0.12)' }} />
                <div className="gp-dialog-body">
                  <p className="gp-dialog-sub">{fmtDate(evDate)} · {fmtTime(evDate)}</p>
                  <h2 className="gp-dialog-title">{selectedEvent.title}</h2>

                  <p className="gp-dialog-section-title" style={{ marginTop: 20 }}>About this event</p>
                  <p className="gp-dialog-text">{selectedEvent.description}</p>

                  <div className="gp-dialog-grid">
                    <div>
                      <p className="gp-dialog-field-label">Location</p>
                      <p className="gp-dialog-field-value">{selectedEvent.location || 'TBD'}</p>
                    </div>
                    <div>
                      <p className="gp-dialog-field-label">Date &amp; Time</p>
                      <p className="gp-dialog-field-value">{fmtDate(evDate)} at {fmtTime(evDate)}</p>
                    </div>
                    <div>
                      <p className="gp-dialog-field-label">Registered</p>
                      <p className="gp-dialog-field-value">{current} / {selectedEvent.max_participants}</p>
                    </div>
                    <div>
                      <p className="gp-dialog-field-label">Spots Left</p>
                      <p className="gp-dialog-field-value" style={{ color: spots <= 0 ? 'var(--rose)' : spots / selectedEvent.max_participants <= 0.2 ? 'var(--amber)' : 'var(--green)' }}>
                        {spots <= 0 ? 'Full' : spots}
                      </p>
                    </div>
                  </div>

                  <div className="gp-dialog-actions">
                    <button className="gp-dialog-cancel" onClick={() => setDetailOpen(false)}>Close</button>
                    <button
                      className="gp-dialog-cta"
                      disabled={!isUpcoming || spots <= 0}
                      style={(!isUpcoming || spots <= 0) ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
                      onClick={() => { setDetailOpen(false); setAuthOpen(true); }}
                    >
                      Register Now <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* ── Auth Modal ── */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => navigate('/student/events')}
        defaultTab="login"
      />
    </GuestLayout>
  );
}