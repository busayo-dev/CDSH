import React, { useEffect, useState, useMemo } from 'react';
import { useLocation } from 'wouter';
import { publicOpportunitiesAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Search,
  MapPin,
  Calendar,
  Tag,
  ArrowRight,
  AlertCircle,
  Briefcase,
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
interface Opportunity {
  id: number;
  title: string;
  description: string;
  category: string;
  type: string;
  deadline: string;
  location: string;
  status: string;
}

type SortKey = 'deadline' | 'title' | 'category';

/* ─── Helpers ────────────────────────────────────────────────────────────────── */
const fmtDate = (d: string) => {
  const date = new Date(d);
  return isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const isUrgent = (deadline: string) => {
  const d = new Date(deadline);
  const diff = d.getTime() - Date.now();
  return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000; // within 7 days
};

const stripColour = (type: string) =>
  type === 'career' ? '' : type === 'sustainability' ? 'teal' : 'purple';

/* ─── Component ──────────────────────────────────────────────────────────────── */
export default function Opportunities() {
  const [, navigate] = useLocation();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & filter
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [deadlineFrom, setDeadlineFrom] = useState('');
  const [deadlineTo, setDeadlineTo] = useState('');

  // Sort
  const [sortKey, setSortKey] = useState<SortKey>('deadline');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Dialogs
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => { fetchOpportunities(); }, []);

  const fetchOpportunities = async () => {
    try {
      const res = await publicOpportunitiesAPI.getAll();
      setOpportunities(res.data);
      setCurrentPage(1);
    } catch {
      toast.error('Failed to load opportunities');
    } finally {
      setIsLoading(false);
    }
  };

  // Unique categories for filter
  const categories = useMemo(
    () => [...new Set(opportunities.map((o) => o.category))].sort(),
    [opportunities]
  );

  const hasFilters = Boolean(searchTerm || typeFilter || categoryFilter || deadlineFrom || deadlineTo);

  const resetFilters = () => {
    setSearchTerm('');
    setTypeFilter('');
    setCategoryFilter('');
    setDeadlineFrom('');
    setDeadlineTo('');
    setCurrentPage(1);
  };

  /* ── Filter → Sort → Paginate ── */
  const filtered = useMemo(() => {
    return opportunities.filter((o) => {
      const q = searchTerm.toLowerCase();
      const searchMatch = !q || o.title.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) || o.location.toLowerCase().includes(q);
      const typeMatch = !typeFilter || o.type === typeFilter;
      const catMatch = !categoryFilter || o.category === categoryFilter;
      let dlMatch = true;
      if (deadlineFrom) dlMatch = new Date(o.deadline) >= new Date(deadlineFrom);
      if (deadlineTo && dlMatch) dlMatch = new Date(o.deadline) <= new Date(deadlineTo);
      return searchMatch && typeMatch && catMatch && dlMatch;
    });
  }, [opportunities, searchTerm, typeFilter, categoryFilter, deadlineFrom, deadlineTo]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey]; const bv = b[sortKey];
      const cmp = typeof av === 'string' && typeof bv === 'string'
        ? av.localeCompare(bv) : String(av).localeCompare(String(bv));
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortOrder]);

  const totalPages = Math.ceil(sorted.length / itemsPerPage);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sorted.slice(start, start + itemsPerPage);
  }, [sorted, currentPage, itemsPerPage]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortOrder('asc'); }
    setCurrentPage(1);
  };

  const openDetail = (opp: Opportunity) => { setSelectedOpp(opp); setDetailOpen(true); };

  /* ── Loading ── */
  if (isLoading) {
    return (
      <GuestLayout>
        <div className="gp-loader gp-root">
          <span className="gp-loader-dot" /><span className="gp-loader-dot" /><span className="gp-loader-dot" />
          <p className="gp-loader-text">Loading opportunities…</p>
        </div>
      </GuestLayout>
    );
  }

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
                  <Briefcase size={11} />
                  Career &amp; Sustainability
                </div>
                <h1 className="gp-hero-title">Opportunities</h1>
                <p className="gp-hero-sub">
                  Explore career and sustainability opportunities tailored for your growth
                </p>
              </div>
              <div className="gp-hero-count">
                <div className="gp-hero-count-number">{opportunities.length}</div>
                <div className="gp-hero-count-label">Available</div>
              </div>
            </div>
          </div>

          {/* ── Search + Filters ── */}
          <div className="gp-filters">
            {/* Search bar */}
            <div className="gp-search-row">
              <span className="gp-search-icon"><Search size={16} /></span>
              <input
                className="gp-search-input"
                placeholder="Search by title, category, or location…"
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
                className={`gp-filter-chip${typeFilter === 'career' ? ' active' : ''}`}
                onClick={() => { setTypeFilter(typeFilter === 'career' ? '' : 'career'); setCurrentPage(1); }}
              >
                Career
              </button>
              <button
                className={`gp-filter-chip${typeFilter === 'sustainability' ? ' active' : ''}`}
                onClick={() => { setTypeFilter(typeFilter === 'sustainability' ? '' : 'sustainability'); setCurrentPage(1); }}
              >
                Sustainability
              </button>

              {categories.length > 0 && (
                <select
                  className="gp-filter-select"
                  value={categoryFilter}
                  onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              )}

              <input
                type="date"
                className="gp-date-input"
                value={deadlineFrom}
                title="Deadline from"
                onChange={(e) => { setDeadlineFrom(e.target.value); setCurrentPage(1); }}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--ink-faint)' }}>→</span>
              <input
                type="date"
                className="gp-date-input"
                value={deadlineTo}
                title="Deadline to"
                onChange={(e) => { setDeadlineTo(e.target.value); setCurrentPage(1); }}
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
              Showing <strong>{filtered.length}</strong> of <strong>{opportunities.length}</strong> opportunities
            </p>
            <div className="gp-sort-row">
              Sort:
              <button className={`gp-sort-btn${sortKey === 'deadline' ? ' active' : ''}`} onClick={() => toggleSort('deadline')}>
                Deadline {sortKey === 'deadline' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
              </button>
              <button className={`gp-sort-btn${sortKey === 'title' ? ' active' : ''}`} onClick={() => toggleSort('title')}>
                Title {sortKey === 'title' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
              </button>
            </div>
          </div>

          {/* ── Grid ── */}
          {paginated.length === 0 ? (
            <div className="gp-empty">
              <div className="gp-empty-icon"><AlertCircle size={22} /></div>
              <p className="gp-empty-title">No opportunities found</p>
              <p className="gp-empty-sub">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="gp-grid">
              {paginated.map((opp) => {
                const urgent = isUrgent(opp.deadline);
                const stripCls = stripColour(opp.type);
                return (
                  <div key={opp.id} className="gp-card">
                    <div className={`gp-card-strip${stripCls ? ` ${stripCls}` : ''}`} />
                    <div className="gp-card-body">
                      {/* Top row */}
                      <div className="gp-card-top">
                        <span className={`gp-pill gp-pill-${opp.type === 'career' ? 'career' : 'sustain'}`}>
                          {opp.type}
                        </span>
                        <span className={`gp-deadline${urgent ? ' urgent' : ''}`}>
                          {urgent ? '⚡ ' : ''}{fmtDate(opp.deadline)}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="gp-card-title">{opp.title}</h3>

                      {/* Description */}
                      <p className="gp-card-desc">{opp.description}</p>

                      {/* Meta */}
                      <div className="gp-card-meta">
                        <div className="gp-meta-row">
                          <Tag size={13} />
                          {opp.category}
                        </div>
                        <div className="gp-meta-row">
                          <MapPin size={13} />
                          {opp.location || 'Remote'}
                        </div>
                        <div className="gp-meta-row">
                          <Calendar size={13} />
                          Deadline: {fmtDate(opp.deadline)}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="gp-card-actions">
                        <button className="gp-btn-outline" onClick={() => openDetail(opp)}>
                          Details
                        </button>
                        <button className="gp-btn-primary" onClick={() => setAuthOpen(true)}>
                          Apply <ArrowRight size={13} />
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
          {selectedOpp && (
            <>
              <div className="gp-dialog-strip" />
              <div className="gp-dialog-body">
                <p className="gp-dialog-sub">{selectedOpp.category} · {selectedOpp.type}</p>
                <h2 className="gp-dialog-title">{selectedOpp.title}</h2>

                <p className="gp-dialog-section-title" style={{ marginTop: 20 }}>Description</p>
                <p className="gp-dialog-text">{selectedOpp.description}</p>

                <div className="gp-dialog-grid">
                  <div>
                    <p className="gp-dialog-field-label">Location</p>
                    <p className="gp-dialog-field-value">{selectedOpp.location || 'Remote'}</p>
                  </div>
                  <div>
                    <p className="gp-dialog-field-label">Deadline</p>
                    <p className="gp-dialog-field-value">{fmtDate(selectedOpp.deadline)}</p>
                  </div>
                  <div>
                    <p className="gp-dialog-field-label">Type</p>
                    <p className="gp-dialog-field-value" style={{ textTransform: 'capitalize' }}>{selectedOpp.type}</p>
                  </div>
                  <div>
                    <p className="gp-dialog-field-label">Category</p>
                    <p className="gp-dialog-field-value">{selectedOpp.category}</p>
                  </div>
                </div>

                <div className="gp-dialog-actions">
                  <button className="gp-dialog-cancel" onClick={() => setDetailOpen(false)}>Close</button>
                  <button
                    className="gp-dialog-cta"
                    onClick={() => { setDetailOpen(false); setAuthOpen(true); }}
                  >
                    Apply Now <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Auth Modal ── */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => navigate('/student/opportunities')}
        defaultTab="login"
      />
    </GuestLayout>
  );
}