import React, { useEffect, useState, useMemo } from 'react';
import StudentLayout from '@/components/StudentLayout';
import { studentEventsAPI, publicEventsAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Loader2,
  Search,
  MapPin,
  Calendar,
  Users,
  ArrowRight,
  AlertCircle,
  Trash2,
  Clock,
  Lock,
  CalendarDays,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import AdvancedFilter from '@/components/AdvancedFilter';
import Pagination from '@/components/Pagination';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import './StudentEvents.css';

interface EventRegistration {
  id: number;
  event_id: number;
  event_title: string;
  event_date: string;
  event_location: string;
  registered_date: string;
  status: string;
}

interface Event {
  id: number;
  title: string;
  description: string;
  event_date: string;
  location: string;
  max_participants: number;
  current_participants?: number;
  is_full?: boolean;
}

function parseEventDate(dateStr: string | undefined | null): Date | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

function formatDate(d: Date | null, opts?: Intl.DateTimeFormatOptions): string {
  if (!d) return 'TBD';
  return d.toLocaleDateString('en-US', opts ?? { year: 'numeric', month: 'short', day: 'numeric' });
}

/* ─── Status badge ────────────────────────────────────────────────────────────── */
function RegStatusBadge({ status }: { status: string }) {
  const map: Record<string, { cls: string; Icon: React.ElementType; label: string }> = {
    pending:  { cls: 'se-badge se-badge-pending',  Icon: Clock,        label: 'Pending'  },
    accepted: { cls: 'se-badge se-badge-accepted', Icon: CheckCircle,  label: 'Accepted' },
    rejected: { cls: 'se-badge se-badge-rejected', Icon: XCircle,      label: 'Rejected' },
  };
  const entry = map[status] ?? { cls: 'se-badge se-badge-pending', Icon: Clock, label: status };
  const { cls, Icon, label } = entry;
  return <span className={cls}><Icon size={11} />{label}</span>;
}

/* ─── Main Component ──────────────────────────────────────────────────────────── */
export default function StudentEvents() {
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isRegisteringId, setIsRegisteringId] = useState<number | null>(null);
  const [isUnregisteringId, setIsUnregisteringId] = useState<number | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [sortKey] = useState<string | null>('event_date');
  const [sortOrder] = useState<'asc' | 'desc'>('asc');
  const [activeTab, setActiveTab] = useState<'registrations' | 'browse'>('registrations');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [regsRes, eventsRes] = await Promise.all([
        studentEventsAPI.getMyRegistrations(),
        publicEventsAPI.getAll(),
      ]);
      setRegistrations(regsRes.data);
      setEvents(eventsRes.data);
      setCurrentPage(1);
    } catch {
      toast.error('Failed to load events');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (eventId: number) => {
    setIsRegisteringId(eventId);
    try {
      await studentEventsAPI.register(eventId);
      toast.success('Registered successfully! Awaiting admin approval.');
      fetchData();
      setIsDetailDialogOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.msg || 'Failed to register for event');
    } finally {
      setIsRegisteringId(null);
    }
  };

  const handleUnregister = async (eventId: number) => {
    setIsUnregisteringId(eventId);
    try {
      await studentEventsAPI.unregister(eventId);
      toast.success('Unregistered from event successfully');
      fetchData();
    } catch {
      toast.error('Failed to unregister from event');
    } finally {
      setIsUnregisteringId(null);
    }
  };

  const registeredIds = useMemo(
    () => new Set(registrations.map((r) => r.event_id)),
    [registrations]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const q = searchTerm.toLowerCase();
      const searchMatch =
        event.title.toLowerCase().includes(q) ||
        event.location.toLowerCase().includes(q);

      let dateMatch = true;
      if (filterValues.date_from || filterValues.date_to) {
        const d = parseEventDate(event.event_date);
        if (!d) return false;
        if (filterValues.date_from) dateMatch = d >= new Date(filterValues.date_from);
        if (filterValues.date_to && dateMatch) dateMatch = d <= new Date(filterValues.date_to);
      }

      const capacityMatch =
        !filterValues.capacity ||
        (filterValues.capacity === 'available' && !event.is_full) ||
        (filterValues.capacity === 'limited' && event.max_participants > 0);

      return searchMatch && dateMatch && capacityMatch;
    });
  }, [events, searchTerm, filterValues]);

  const sortedEvents = useMemo(() => {
    const sorted = [...filteredEvents];
    if (sortKey && sortOrder) {
      sorted.sort((a, b) => {
        const aVal = a[sortKey as keyof Event];
        const bVal = b[sortKey as keyof Event];
        if (aVal === bVal) return 0;
        const cmp = typeof aVal === 'string' && typeof bVal === 'string'
          ? aVal.localeCompare(bVal)
          : String(aVal).localeCompare(String(bVal));
        return sortOrder === 'asc' ? cmp : -cmp;
      });
    }
    return sorted;
  }, [filteredEvents, sortKey, sortOrder]);

  const totalPages = Math.ceil(sortedEvents.length / itemsPerPage);
  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedEvents.slice(start, start + itemsPerPage);
  }, [sortedEvents, currentPage, itemsPerPage]);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <StudentLayout>
        <div className="se-loader">
          <div className="se-loader-dots">
            <span className="se-loader-dot" />
            <span className="se-loader-dot" />
            <span className="se-loader-dot" />
          </div>
          <span style={{ fontSize: '0.875rem', color: 'var(--ink-muted)' }}>Loading events…</span>
        </div>
      </StudentLayout>
    );
  }

  const selIsFull = selectedEvent?.is_full ?? false;
  const selIsRegistered = selectedEvent ? registeredIds.has(selectedEvent.id) : false;
  const selDate = parseEventDate(selectedEvent?.event_date);
  const selIsUpcoming = selDate ? selDate > new Date() : false;

  return (
    <StudentLayout>
      <div className="se-root">

        {/* ── Page Header ── */}
        <div className="se-page-header">
          <h1 className="se-page-title">Events</h1>
          <p className="se-page-subtitle">Manage your registrations and explore upcoming events</p>
        </div>

        {/* ── Tabs ── */}
        <div className="se-tabs-bar">
          <button
            className={`se-tab-btn ${activeTab === 'registrations' ? 'active' : ''}`}
            onClick={() => { setActiveTab('registrations'); setCurrentPage(1); }}
          >
            My Registrations
            <span className="se-tab-count">{registrations.length}</span>
          </button>
          <button
            className={`se-tab-btn ${activeTab === 'browse' ? 'active' : ''}`}
            onClick={() => { setActiveTab('browse'); setCurrentPage(1); }}
          >
            Browse Events
            <span className="se-tab-count">{events.length}</span>
          </button>
        </div>

        {/* ── Registrations Tab ── */}
        {activeTab === 'registrations' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {registrations.length === 0 ? (
              <div className="se-empty se-animate">
                <div className="se-empty-icon"><CalendarDays size={22} /></div>
                <p className="se-empty-title">No registrations yet</p>
                <p className="se-empty-text">Browse upcoming events and register to get started.</p>
                <button
                  className="se-btn-primary amber"
                  style={{ width: 'fit-content', margin: '0 auto' }}
                  onClick={() => setActiveTab('browse')}
                >
                  Browse Events <ArrowRight size={14} />
                </button>
              </div>
            ) : (
              registrations.map((reg, i) => (
                <div key={reg.id} className={`se-reg-card se-animate se-animate-d${Math.min(i + 1, 3) as 1 | 2 | 3}`}>
                  <div className="se-reg-row">
                    <div className="se-reg-body">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                        <h3 className="se-reg-title">{reg.event_title}</h3>
                        <RegStatusBadge status={reg.status} />
                      </div>
                      <div className="se-reg-meta">
                        <span className="se-reg-meta-item">
                          <Calendar size={13} />
                          {formatDate(parseEventDate(reg.event_date), { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {reg.event_location && (
                          <span className="se-reg-meta-item"><MapPin size={13} />{reg.event_location}</span>
                        )}
                        <span className="se-reg-meta-item">
                          <Clock size={13} />Registered: {formatDate(parseEventDate(reg.registered_date))}
                        </span>
                      </div>
                    </div>
                    <button
                      className="se-btn-danger-ghost"
                      onClick={() => handleUnregister(reg.event_id)}
                      disabled={isUnregisteringId === reg.event_id}
                      title="Unregister from event"
                    >
                      {isUnregisteringId === reg.event_id
                        ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
                        : <Trash2 size={15} />}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Browse Tab ── */}
        {activeTab === 'browse' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Search */}
            <div className="se-search-wrap">
              <div className="se-search-inner">
                <Search size={16} className="se-search-icon" />
                <input
                  className="se-search-input"
                  placeholder="Search by event title or location…"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
              </div>
            </div>

            {/* Filters */}
            <AdvancedFilter
              filters={[
                { id: 'date', label: 'Event Date Range', type: 'dateRange' },
                {
                  id: 'capacity', label: 'Capacity', type: 'select',
                  options: [
                    { value: 'available', label: 'Available Spots' },
                    { value: 'limited', label: 'Limited Capacity' },
                  ],
                },
              ]}
              onFilterChange={(values) => { setFilterValues(values); setCurrentPage(1); }}
              onReset={() => { setFilterValues({}); setCurrentPage(1); }}
            />

            {/* Results count */}
            <p className="se-results-summary">
              Showing <strong>{filteredEvents.length}</strong> of <strong>{events.length}</strong> events
            </p>

            {/* Grid */}
            {paginatedEvents.length === 0 ? (
              <div className="se-empty">
                <div className="se-empty-icon"><AlertCircle size={22} /></div>
                <p className="se-empty-title">No events found</p>
                <p className="se-empty-text">Try adjusting your search or filters.</p>
              </div>
            ) : (
              <div className="se-event-grid">
                {paginatedEvents.map((event) => {
                  const isRegistered = registeredIds.has(event.id);
                  const isFull = event.is_full ?? false;
                  const eventDate = parseEventDate(event.event_date);
                  const isUpcoming = eventDate ? eventDate > new Date() : false;
                  const filled = event.current_participants ?? 0;
                  const capacityPct = event.max_participants > 0
                    ? Math.min((filled / event.max_participants) * 100, 100)
                    : 0;

                  return (
                    <div key={event.id} className={`se-event-card se-animate ${!isUpcoming ? 'is-past' : ''}`}>
                      <div className="se-event-card-top">
                        {/* Badges row */}
                        <div className="se-event-card-badges">
                          <span className={`se-badge ${isUpcoming ? 'se-badge-upcoming' : 'se-badge-past'}`}>
                            {isUpcoming ? <Calendar size={10} /> : <Clock size={10} />}
                            {isUpcoming ? 'Upcoming' : 'Past Event'}
                          </span>
                          <div className="se-event-card-badge-group">
                            {isRegistered && (
                              <span className="se-badge se-badge-registered">
                                <CheckCircle size={10} />Registered
                              </span>
                            )}
                            {isFull && (
                              <span className="se-badge se-badge-full">
                                <Lock size={10} />Full
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="se-event-card-title">{event.title}</h3>
                        <p className="se-event-card-desc">{event.description}</p>

                        {/* Meta */}
                        <div className="se-event-card-meta">
                          <div className="se-event-card-meta-row">
                            <Calendar size={12} />
                            {eventDate
                              ? eventDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                              : 'Date TBD'}
                          </div>
                          <div className="se-event-card-meta-row">
                            <MapPin size={12} />{event.location || 'TBD'}
                          </div>
                          {/* Capacity bar */}
                          <div className="se-event-card-meta-row">
                            <Users size={12} />
                            <div className="se-capacity-wrap">
                              <div className="se-capacity-bar-bg">
                                <div
                                  className={`se-capacity-bar-fill ${isFull ? 'full' : ''}`}
                                  style={{ width: `${capacityPct}%` }}
                                />
                              </div>
                              <span className={`se-capacity-label ${isFull ? 'full' : ''}`}>
                                {filled}/{event.max_participants}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="se-event-card-footer">
                        <button
                          className="se-btn-outline"
                          onClick={() => { setSelectedEvent(event); setIsDetailDialogOpen(true); }}
                        >
                          View Details
                        </button>
                        <button
                          className={`se-btn-primary ${isRegistered ? 'registered' : ''}`}
                          onClick={() => handleRegister(event.id)}
                          disabled={isRegistered || !isUpcoming || isRegisteringId === event.id || isFull}
                          title={isFull ? 'Maximum participants reached' : ''}
                        >
                          {isRegisteringId === event.id ? (
                            <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                          ) : isRegistered ? (
                            <><CheckCircle size={13} />Registered</>
                          ) : !isUpcoming ? (
                            'Past Event'
                          ) : isFull ? (
                            <><Lock size={13} />Full</>
                          ) : (
                            <>Register <ArrowRight size={13} /></>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {filteredEvents.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredEvents.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={setItemsPerPage}
              />
            )}
          </div>
        )}
      </div>

      {/* ── Details Dialog ── */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent style={{ maxWidth: 580, maxHeight: '85vh', overflowY: 'auto', fontFamily: "'DM Sans', sans-serif", background: 'var(--warm-white)', borderRadius: 20 }}>
          <DialogHeader>
            <DialogTitle className="se-dialog-title">{selectedEvent?.title}</DialogTitle>
            <DialogDescription style={{ color: 'var(--ink-muted)', fontSize: '0.875rem' }}>
              {selDate
                ? selDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                : 'Date TBD'}
            </DialogDescription>
          </DialogHeader>

          {selectedEvent && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 4 }}>

              {/* Description */}
              <div>
                <p className="se-dialog-section-label">About this event</p>
                <p className="se-dialog-desc">{selectedEvent.description}</p>
              </div>

              {/* Meta grid */}
              <div className="se-dialog-meta-grid">
                <div>
                  <p className="se-dialog-section-label">Location</p>
                  <p className="se-dialog-section-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={14} style={{ color: 'var(--ink-faint)' }} />
                    {selectedEvent.location || 'TBD'}
                  </p>
                </div>
                <div>
                  <p className="se-dialog-section-label">Date & Time</p>
                  <p className="se-dialog-section-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} style={{ color: 'var(--ink-faint)' }} />
                    {selDate
                      ? selDate.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                      : 'TBD'}
                  </p>
                </div>
                <div>
                  <p className="se-dialog-section-label">Capacity</p>
                  <p className="se-dialog-section-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={14} style={{ color: 'var(--ink-faint)' }} />
                    {selectedEvent.current_participants ?? 0} / {selectedEvent.max_participants} registered
                  </p>
                </div>
                <div>
                  <p className="se-dialog-section-label">Available Spots</p>
                  <p className="se-dialog-section-value" style={{ color: selIsFull ? 'var(--rose)' : 'var(--ink)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {selIsFull
                      ? <><Lock size={14} />Event Full</>
                      : selectedEvent.max_participants - (selectedEvent.current_participants ?? 0)}
                  </p>
                </div>
              </div>

              {/* Full warning */}
              {selIsFull && (
                <div className="se-dialog-alert">
                  <AlertCircle size={15} />
                  This event has reached its maximum participant limit.
                </div>
              )}

              {/* Footer */}
              <div className="se-dialog-footer">
                <button className="se-btn-outline" onClick={() => setIsDetailDialogOpen(false)}>Close</button>
                <button
                  className={`se-btn-primary ${selIsRegistered ? 'registered' : 'amber'}`}
                  onClick={() => { handleRegister(selectedEvent.id); setIsDetailDialogOpen(false); }}
                  disabled={selIsRegistered || isRegisteringId === selectedEvent.id || selIsFull || !selIsUpcoming}
                >
                  {isRegisteringId === selectedEvent.id ? (
                    <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />Registering…</>
                  ) : selIsRegistered ? (
                    <><CheckCircle size={14} />Already Registered</>
                  ) : selIsFull ? (
                    <><Lock size={14} />Event Full</>
                  ) : !selIsUpcoming ? (
                    'Event Ended'
                  ) : (
                    <>Register Now <ArrowRight size={14} /></>
                  )}
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </StudentLayout>
  );
}