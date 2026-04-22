import React, { useEffect, useState, useMemo } from 'react';
import StudentLayout from '@/components/StudentLayout';
import { studentApplicationsAPI, publicOpportunitiesAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Loader2,
  Search,
  MapPin,
  Calendar,
  Tag,
  ArrowRight,
  Briefcase,
  Leaf,
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  AlertCircle,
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
import './StudentOpportunities.css';

interface Application {
  id: number;
  opportunity_id: number;
  opportunity_title: string;
  opportunity_category?: string;
  opportunity_type: string;
  opportunity_deadline?: string | null;
  opportunity_location?: string | null;
  status: 'pending' | 'accepted' | 'rejected';
  applied_date?: string | null;
  applied_at?: string | null;
}

const formatDate = (value?: string | null) => {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const sortDateValue = (value?: string | null) => {
  if (!value) return Number.MAX_SAFE_INTEGER;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? Number.MAX_SAFE_INTEGER : parsed.getTime();
};

const normalizeApplication = (application: Application) => ({
  ...application,
  applied_date: application.applied_date ?? application.applied_at ?? null,
});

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

/* ─── Status badge helper ─────────────────────────────────────────────────────── */
function StatusBadge({ status }: { status: Application['status'] }) {
  const map = {
    pending:  { cls: 'so-badge so-badge-pending',  Icon: Clock,         label: 'Pending'  },
    accepted: { cls: 'so-badge so-badge-accepted', Icon: CheckCircle,   label: 'Accepted' },
    rejected: { cls: 'so-badge so-badge-rejected', Icon: XCircle,       label: 'Rejected' },
  };
  const { cls, Icon, label } = map[status] ?? map.pending;
  return (
    <span className={cls}>
      <Icon size={11} />
      {label}
    </span>
  );
}

/* ─── Type badge helper ───────────────────────────────────────────────────────── */
function TypeBadge({ type }: { type: string }) {
  const isCareer = type === 'career';
  return (
    <span className={`so-badge ${isCareer ? 'so-badge-career' : 'so-badge-sustainability'}`}>
      {isCareer ? <Briefcase size={10} /> : <Leaf size={10} />}
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </span>
  );
}

/* ─── Main Component ──────────────────────────────────────────────────────────── */
export default function StudentOpportunities() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isApplyingId, setIsApplyingId] = useState<number | null>(null);
  const [isWithdrawingId, setIsWithdrawingId] = useState<number | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [sortKey] = useState<string | null>('deadline');
  const [sortOrder] = useState<'asc' | 'desc'>('asc');
  const [activeTab, setActiveTab] = useState<'applications' | 'browse'>('applications');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [appsRes, oppsRes] = await Promise.all([
        studentApplicationsAPI.getAll(),
        publicOpportunitiesAPI.getAll(),
      ]);
      setApplications(Array.isArray(appsRes.data) ? appsRes.data.map(normalizeApplication) : []);
      setOpportunities(oppsRes.data);
      setCurrentPage(1);
    } catch {
      toast.error('Failed to load opportunities');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async (opportunityId: number) => {
    setIsApplyingId(opportunityId);
    try {
      await studentApplicationsAPI.apply(opportunityId);
      toast.success('Application submitted successfully!');
      fetchData();
      setIsDetailDialogOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.msg || 'Failed to apply for opportunity');
    } finally {
      setIsApplyingId(null);
    }
  };

  const handleWithdraw = async (applicationId: number) => {
    setIsWithdrawingId(applicationId);
    try {
      await studentApplicationsAPI.withdraw(applicationId);
      toast.success('Application withdrawn successfully');
      fetchData();
    } catch {
      toast.error('Failed to withdraw application');
    } finally {
      setIsWithdrawingId(null);
    }
  };

  const appliedIds = useMemo(
    () => new Set(applications.map((app) => app.opportunity_id)),
    [applications]
  );

  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((opp) => {
      const q = searchTerm.toLowerCase();
      const searchMatch =
        opp.title.toLowerCase().includes(q) ||
        opp.category.toLowerCase().includes(q) ||
        opp.location.toLowerCase().includes(q);
      const typeMatch = !filterValues.type || opp.type === filterValues.type;
      const categoryMatch = !filterValues.category || opp.category === filterValues.category;
      let deadlineMatch = true;
      if (filterValues.deadline_from || filterValues.deadline_to) {
        const d = new Date(opp.deadline);
        if (filterValues.deadline_from) deadlineMatch = d >= new Date(filterValues.deadline_from);
        if (filterValues.deadline_to && deadlineMatch) deadlineMatch = d <= new Date(filterValues.deadline_to);
      }
      return searchMatch && typeMatch && categoryMatch && deadlineMatch;
    });
  }, [opportunities, searchTerm, filterValues]);

  const sortedOpportunities = useMemo(() => {
    const sorted = [...filteredOpportunities];
    if (sortKey && sortOrder) {
      sorted.sort((a, b) => {
        const aVal = a[sortKey as keyof Opportunity];
        const bVal = b[sortKey as keyof Opportunity];
        if (sortKey === 'deadline') {
          const cmp = sortDateValue(String(aVal)) - sortDateValue(String(bVal));
          return sortOrder === 'asc' ? cmp : -cmp;
        }
        if (aVal === bVal) return 0;
        const cmp = typeof aVal === 'string' && typeof bVal === 'string'
          ? aVal.localeCompare(bVal)
          : String(aVal).localeCompare(String(bVal));
        return sortOrder === 'asc' ? cmp : -cmp;
      });
    }
    return sorted;
  }, [filteredOpportunities, sortKey, sortOrder]);

  const totalPages = Math.ceil(sortedOpportunities.length / itemsPerPage);
  const paginatedOpportunities = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedOpportunities.slice(start, start + itemsPerPage);
  }, [sortedOpportunities, currentPage, itemsPerPage]);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <StudentLayout>
        <div className="so-loader">
          <div className="so-loader-dots">
            <span className="so-loader-dot" />
            <span className="so-loader-dot" />
            <span className="so-loader-dot" />
          </div>
          <span style={{ fontSize: '0.875rem', color: 'var(--ink-muted)' }}>Loading opportunities…</span>
        </div>
      </StudentLayout>
    );
  }

  const selectedIsApplied = selectedOpp ? appliedIds.has(selectedOpp.id) : false;

  return (
    <StudentLayout>
      <div className="so-root">

        {/* ── Page Header ── */}
        <div className="so-page-header">
          <h1 className="so-page-title">Opportunities</h1>
          <p className="so-page-subtitle">Manage your applications and explore new opportunities</p>
        </div>

        {/* ── Tabs ── */}
        <div className="so-tabs-bar">
          <button
            className={`so-tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
            onClick={() => { setActiveTab('applications'); setCurrentPage(1); }}
          >
            My Applications
            <span className="so-tab-count">{applications.length}</span>
          </button>
          <button
            className={`so-tab-btn ${activeTab === 'browse' ? 'active' : ''}`}
            onClick={() => { setActiveTab('browse'); setCurrentPage(1); }}
          >
            Browse
            <span className="so-tab-count">{opportunities.length}</span>
          </button>
        </div>

        {/* ── Applications Tab ── */}
        {activeTab === 'applications' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {applications.length === 0 ? (
              <div className="so-empty so-animate">
                <div className="so-empty-icon"><Briefcase size={22} /></div>
                <p className="so-empty-title">No applications yet</p>
                <p className="so-empty-text">Start exploring opportunities and submit your first application.</p>
                <button className="so-btn-primary so-btn-amber" style={{ width: 'fit-content', margin: '0 auto' }} onClick={() => setActiveTab('browse')}>
                  Browse Opportunities <ArrowRight size={14} />
                </button>
              </div>
            ) : (
              applications.map((app, i) => (
                <div key={app.id} className={`so-card so-animate so-animate-d${Math.min(i + 1, 3) as 1 | 2 | 3}`}>
                  <div className="so-app-row">
                    <div className="so-app-body">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                        <h3 className="so-app-title">{app.opportunity_title}</h3>
                        <StatusBadge status={app.status} />
                      </div>
                      <div className="so-app-meta">
                        {app.opportunity_category && (
                          <span className="so-app-meta-item"><Tag size={13} />{app.opportunity_category}</span>
                        )}
                        {app.opportunity_location && (
                          <span className="so-app-meta-item"><MapPin size={13} />{app.opportunity_location}</span>
                        )}
                        <span className="so-app-meta-item">
                          <Calendar size={13} />Applied: {formatDate(app.applied_date)}
                        </span>
                        {app.opportunity_deadline && (
                          <span className="so-app-meta-item">
                            <Clock size={13} />Deadline: {formatDate(app.opportunity_deadline)}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      className="so-btn-danger-ghost"
                      onClick={() => handleWithdraw(app.id)}
                      disabled={isWithdrawingId === app.id}
                      title="Withdraw application"
                    >
                      {isWithdrawingId === app.id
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
            <div className="so-search-wrap">
              <div className="so-search-inner">
                <Search size={16} className="so-search-icon" />
                <input
                  className="so-search-input"
                  placeholder="Search by title, category, or location…"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
              </div>
            </div>

            {/* Filters */}
            <AdvancedFilter
              filters={[
                { id: 'type', label: 'Type', type: 'select', options: [{ value: 'career', label: 'Career' }, { value: 'sustainability', label: 'Sustainability' }] },
                { id: 'category', label: 'Category', type: 'text', placeholder: 'e.g., Technology, Finance' },
                { id: 'deadline', label: 'Deadline Range', type: 'dateRange' },
              ]}
              onFilterChange={(values) => { setFilterValues(values); setCurrentPage(1); }}
              onReset={() => { setFilterValues({}); setCurrentPage(1); }}
            />

            {/* Results count */}
            <p className="so-results-summary">
              Showing <strong>{filteredOpportunities.length}</strong> of <strong>{opportunities.length}</strong> opportunities
            </p>

            {/* Grid */}
            {paginatedOpportunities.length === 0 ? (
              <div className="so-empty">
                <div className="so-empty-icon"><AlertCircle size={22} /></div>
                <p className="so-empty-title">No results found</p>
                <p className="so-empty-text">Try adjusting your search or filters.</p>
              </div>
            ) : (
              <div className="so-opp-grid">
                {paginatedOpportunities.map((opp) => {
                  const isApplied = appliedIds.has(opp.id);
                  return (
                    <div key={opp.id} className="so-opp-card so-animate">
                      <div className="so-opp-card-top">
                        <div className="so-opp-card-badges">
                          <TypeBadge type={opp.type} />
                          {isApplied && <span className="so-badge so-badge-applied"><CheckCircle size={10} />Applied</span>}
                        </div>
                        <h3 className="so-opp-card-title">{opp.title}</h3>
                        <p className="so-opp-card-desc">{opp.description}</p>
                        <div className="so-opp-card-meta">
                          <div className="so-opp-card-meta-row"><Tag size={12} />{opp.category}</div>
                          <div className="so-opp-card-meta-row"><MapPin size={12} />{opp.location || 'Remote'}</div>
                          <div className="so-opp-card-meta-row"><Calendar size={12} />Deadline: {formatDate(opp.deadline)}</div>
                        </div>
                      </div>
                      <div className="so-opp-card-footer">
                        <button className="so-btn-outline" onClick={() => { setSelectedOpp(opp); setIsDetailDialogOpen(true); }}>
                          View Details
                        </button>
                        <button
                          className={`so-btn-primary ${isApplied ? 'applied' : ''}`}
                          onClick={() => handleApply(opp.id)}
                          disabled={isApplied || isApplyingId === opp.id}
                        >
                          {isApplyingId === opp.id ? (
                            <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                          ) : isApplied ? (
                            <><CheckCircle size={13} />Applied</>
                          ) : (
                            <>Apply <ArrowRight size={13} /></>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {filteredOpportunities.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredOpportunities.length}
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
            <DialogTitle className="so-dialog-title">{selectedOpp?.title}</DialogTitle>
            <DialogDescription style={{ color: 'var(--ink-muted)', fontSize: '0.875rem' }}>
              {selectedOpp?.category} · {selectedOpp?.type?.charAt(0).toUpperCase()}{selectedOpp?.type?.slice(1)}
            </DialogDescription>
          </DialogHeader>

          {selectedOpp && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 4 }}>
              {/* Description */}
              <div>
                <p className="so-dialog-section-label">About this opportunity</p>
                <p className="so-dialog-desc">{selectedOpp.description}</p>
              </div>

              {/* Meta grid */}
              <div className="so-dialog-meta-grid">
                <div>
                  <p className="so-dialog-section-label">Location</p>
                  <p className="so-dialog-section-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={14} style={{ color: 'var(--ink-faint)' }} />
                    {selectedOpp.location || 'Remote'}
                  </p>
                </div>
                <div>
                  <p className="so-dialog-section-label">Deadline</p>
                  <p className="so-dialog-section-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} style={{ color: 'var(--ink-faint)' }} />
                    {formatDate(selectedOpp.deadline)}
                  </p>
                </div>
                <div>
                  <p className="so-dialog-section-label">Category</p>
                  <p className="so-dialog-section-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Tag size={14} style={{ color: 'var(--ink-faint)' }} />
                    {selectedOpp.category}
                  </p>
                </div>
                <div>
                  <p className="so-dialog-section-label">Type</p>
                  <div style={{ marginTop: 4 }}><TypeBadge type={selectedOpp.type} /></div>
                </div>
              </div>

              {/* Footer */}
              <div className="so-dialog-footer">
                <button className="so-btn-outline" onClick={() => setIsDetailDialogOpen(false)}>Close</button>
                <button
                  className={`so-btn-primary ${selectedIsApplied ? 'applied' : 'so-btn-amber'}`}
                  onClick={() => { handleApply(selectedOpp.id); setIsDetailDialogOpen(false); }}
                  disabled={selectedIsApplied || isApplyingId === selectedOpp.id}
                >
                  {isApplyingId === selectedOpp.id ? (
                    <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />Applying…</>
                  ) : selectedIsApplied ? (
                    <><CheckCircle size={14} />Already Applied</>
                  ) : (
                    <>Apply Now <ArrowRight size={14} /></>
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