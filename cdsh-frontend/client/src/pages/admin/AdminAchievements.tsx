import React, { useEffect, useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import IconPicker from '@/components/IconPicker';
import { getIconComponent } from '@/lib/iconUtils';
import {
  adminAchievementsAPI,
  adminEventsAPI,
  adminOpportunitiesAPI,
} from '@/lib/api';
import { toast } from 'sonner';
import {
  Plus,
  Edit2,
  Trash2,
  Loader2,
  Search,
  Trophy,
  Check,
  Users,
  Award,
  Sparkles,
  ChevronRight,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Achievement {
  id: number;
  name: string;
  description: string;
  badge_icon: string;
  criteria_type: string | null;
  criteria_value: number | null;
  assigned_count?: number;
}

interface StudentTarget {
  id: number;
  full_name: string;
  email: string;
  applications_count: number;
  events_count: number;
  achievements_count: number;
  earned_achievement_ids: number[];
  earned_achievement_names: string[];
}

interface EventOption {
  id: number;
  title: string;
}

interface OpportunityOption {
  id: number;
  title: string;
}

const emptyForm = {
  name: '',
  description: '',
  badge_icon: 'Trophy',
  criteria_type: '',
  criteria_value: null as number | null,
};

type TabId = 'award' | 'manage';

export default function AdminAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [students, setStudents] = useState<StudentTarget[]>([]);
  const [events, setEvents] = useState<EventOption[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunityOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStudentsLoading, setIsStudentsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [achievementSearch, setAchievementSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [sourceType, setSourceType] = useState<'all' | 'event' | 'opportunity'>('all');
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedOpportunityId, setSelectedOpportunityId] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [selectedAchievementIds, setSelectedAchievementIds] = useState<number[]>([]);
  const [editingAchievement, setEditingAchievement] = useState<Achievement | null>(null);
  const [deleteAchievementId, setDeleteAchievementId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [activeTab, setActiveTab] = useState<TabId>('award');

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (isLoading) return;
    const timer = window.setTimeout(() => {
      fetchStudents();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [studentSearch, sourceType, selectedEventId, selectedOpportunityId, isLoading]);

  const fetchInitialData = async () => {
    try {
      const [achievementsRes, eventsRes, opportunitiesRes] = await Promise.all([
        adminAchievementsAPI.getAll(),
        adminEventsAPI.getAll(),
        adminOpportunitiesAPI.getAll(),
      ]);
      setAchievements(Array.isArray(achievementsRes.data) ? achievementsRes.data : []);
      setEvents(Array.isArray(eventsRes.data) ? eventsRes.data : []);
      setOpportunities(Array.isArray(opportunitiesRes.data) ? opportunitiesRes.data : []);
      await fetchStudents();
    } catch (error) {
      console.error('Failed to load achievement workspace:', error);
      toast.error('Failed to load achievements workspace');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStudents = async () => {
    setIsStudentsLoading(true);
    try {
      const params: Record<string, string | number> = {};
      if (studentSearch.trim()) params.search = studentSearch.trim();
      if (sourceType === 'event' && selectedEventId) params.event_id = Number(selectedEventId);
      if (sourceType === 'opportunity' && selectedOpportunityId) params.opportunity_id = Number(selectedOpportunityId);

      const response = await adminAchievementsAPI.getAssignableStudents(params);
      const nextStudents: StudentTarget[] = Array.isArray(response.data?.students)
        ? response.data.students
        : [];
      setStudents(nextStudents);
      setSelectedStudentIds((current) =>
        current.filter((id) => nextStudents.some((s: StudentTarget) => s.id === id))
      );
    } catch (error) {
      console.error('Failed to load students:', error);
      toast.error('Failed to load students');
    } finally {
      setIsStudentsLoading(false);
    }
  };

  const fetchAchievements = async () => {
    const response = await adminAchievementsAPI.getAll();
    setAchievements(Array.isArray(response.data) ? response.data : []);
  };

  const filteredAchievements = useMemo(() => {
    return achievements.filter((a) => {
      const kw = achievementSearch.trim().toLowerCase();
      if (!kw) return true;
      return (
        a.name.toLowerCase().includes(kw) ||
        a.description.toLowerCase().includes(kw) ||
        (a.criteria_type && a.criteria_type.toLowerCase().includes(kw))
      );
    });
  }, [achievementSearch, achievements]);

  const allVisibleSelected =
    students.length > 0 && students.every((s) => selectedStudentIds.includes(s.id));

  const handleNew = () => {
    setEditingAchievement(null);
    setFormData(emptyForm);
    setIsDialogOpen(true);
  };

  const handleEdit = (achievement: Achievement) => {
    setEditingAchievement(achievement);
    setFormData({
      name: achievement.name,
      description: achievement.description,
      badge_icon: achievement.badge_icon || 'Trophy',
      criteria_type: achievement.criteria_type || '',
      criteria_value: achievement.criteria_value,
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error('Achievement name is required');
      return;
    }
    setIsSubmitting(true);
    try {
      if (editingAchievement) {
        await adminAchievementsAPI.update(editingAchievement.id, formData);
        toast.success('Achievement updated successfully');
      } else {
        await adminAchievementsAPI.create(formData);
        toast.success('Achievement created successfully');
      }
      setIsDialogOpen(false);
      setEditingAchievement(null);
      setFormData(emptyForm);
      await fetchAchievements();
      await fetchStudents();
    } catch (error: any) {
      toast.error(error.response?.data?.msg || 'Failed to save achievement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteAchievementId) return;
    try {
      await adminAchievementsAPI.delete(deleteAchievementId);
      toast.success('Achievement deleted successfully');
      setDeleteAchievementId(null);
      setSelectedAchievementIds((current) => current.filter((id) => id !== deleteAchievementId));
      await fetchAchievements();
      await fetchStudents();
    } catch (error: any) {
      toast.error(error.response?.data?.msg || 'Failed to delete achievement');
    }
  };

  const toggleStudent = (id: number) => {
    setSelectedStudentIds((current) =>
      current.includes(id) ? current.filter((s) => s !== id) : [...current, id]
    );
  };

  const toggleAchievement = (id: number) => {
    setSelectedAchievementIds((current) =>
      current.includes(id) ? current.filter((a) => a !== id) : [...current, id]
    );
  };

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(students.map((s) => s.id));
    }
  };

  const handleAssign = async () => {
    if (selectedStudentIds.length === 0) {
      toast.error('Select at least one student');
      return;
    }
    if (selectedAchievementIds.length === 0) {
      toast.error('Select at least one achievement to award');
      return;
    }
    setIsAssigning(true);
    try {
      const response = await adminAchievementsAPI.assignBulk({
        user_ids: selectedStudentIds,
        achievement_ids: selectedAchievementIds,
      });
      const assigned = response.data?.assigned_count ?? 0;
      const skipped = response.data?.skipped_count ?? 0;
      toast.success(
        `Awarded ${assigned} achievement records${skipped ? `, skipped ${skipped} already existing` : ''}`
      );
      await Promise.all([fetchAchievements(), fetchStudents()]);
    } catch (error: any) {
      toast.error(error.response?.data?.msg || 'Failed to award achievements');
    } finally {
      setIsAssigning(false);
    }
  };

  const resetFilters = () => {
    setStudentSearch('');
    setSourceType('all');
    setSelectedEventId('');
    setSelectedOpportunityId('');
    setSelectedStudentIds([]);
  };

  const criteriaLabel = (type: string | null) => {
    if (!type) return 'Manual Award';
    const map: Record<string, string> = {
      applications: 'Applications',
      events: 'Events Attended',
      sustainability: 'Sustainability Activities',
    };
    return map[type] ?? type;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white flex items-center justify-center shadow">
            <Loader2 className="w-3 h-3 animate-spin text-amber-500" />
          </div>
        </div>
        <p className="text-sm text-slate-500 font-medium">Loading achievements…</p>
      </div>
    );
  }

  const tabs: { id: TabId; label: string; icon: React.ReactNode; count?: number }[] = [
    {
      id: 'award',
      label: 'Award Achievement',
      icon: <Award className="w-4 h-4" />,
      count: selectedStudentIds.length > 0 ? selectedStudentIds.length : undefined,
    },
    {
      id: 'manage',
      label: 'Manage Achievements',
      icon: <Trophy className="w-4 h-4" />,
      count: achievements.length,
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* ── Page header ── */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md flex-shrink-0">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Achievements</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Create badges, award them to students, and track recognition across your platform.
            </p>
          </div>
        </div>
        <Button
          onClick={handleNew}
          className="bg-slate-900 hover:bg-slate-800 text-white shadow-sm h-10 px-5 rounded-xl font-medium gap-2"
        >
          <Plus className="w-4 h-4" />
          New Achievement
        </Button>
      </div>

      {/* ── Statistics ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {[
          {
            label: 'Total Achievements',
            value: achievements.length,
            icon: <Trophy className="w-5 h-5" />,
            color: 'from-amber-400 to-orange-400',
            bg: 'bg-amber-50',
            text: 'text-amber-600',
          },
          {
            label: 'Students in View',
            value: students.length,
            icon: <Users className="w-5 h-5" />,
            color: 'from-blue-400 to-cyan-400',
            bg: 'bg-blue-50',
            text: 'text-blue-600',
          },
          {
            label: 'Students Selected',
            value: selectedStudentIds.length,
            icon: <Check className="w-5 h-5" />,
            color: 'from-emerald-400 to-teal-400',
            bg: 'bg-emerald-50',
            text: 'text-emerald-600',
          },
          {
            label: 'To Award',
            value: selectedAchievementIds.length,
            icon: <Sparkles className="w-5 h-5" />,
            color: 'from-violet-400 to-purple-400',
            bg: 'bg-violet-50',
            text: 'text-violet-600',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4"
          >
            <div className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center flex-shrink-0 ${stat.text}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 leading-none">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 leading-none">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabbed workspace ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Tab bar */}
        <div className="flex border-b border-slate-100 bg-slate-50/60 px-2 pt-2 gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-t-xl transition-all select-none ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-100 border-b-white -mb-px'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-white/60'
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold ${
                    activeTab === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── TAB: Award Achievement ── */}
        {activeTab === 'award' && (
          <div className="p-6 space-y-6">
            {/* Header row */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Award Achievement</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Select students, pick the achievements to award, then confirm.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  className="rounded-lg h-9 px-4 text-sm border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Reset
                </Button>
                <Button
                  onClick={handleAssign}
                  disabled={isAssigning || selectedStudentIds.length === 0 || selectedAchievementIds.length === 0}
                  className="h-9 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium shadow-sm disabled:opacity-40 gap-2"
                >
                  {isAssigning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Awarding…
                    </>
                  ) : (
                    <>
                      <Award className="w-4 h-4" />
                      Award to {selectedStudentIds.length > 0 ? `${selectedStudentIds.length} ` : ''}Student{selectedStudentIds.length !== 1 ? 's' : ''}
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Achievements to award */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Step 1 — Select achievements to award
              </p>
              {achievements.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-400">
                  No achievements yet.{' '}
                  <button onClick={handleNew} className="text-slate-700 underline underline-offset-2">
                    Create one
                  </button>{' '}
                  first.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                  {achievements.map((achievement) => {
                    const selected = selectedAchievementIds.includes(achievement.id);
                    const IconComponent = getIconComponent(achievement.badge_icon);
                    return (
                      <label
                        key={achievement.id}
                        className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-all ${
                          selected
                            ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleAchievement(achievement.id)}
                          className="sr-only"
                        />
                        <div className="text-2xl leading-none mt-0.5 flex-shrink-0">
                          <IconComponent className="w-6 h-6" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className={`font-semibold text-sm leading-snug ${selected ? 'text-white' : 'text-slate-900'}`}>
                            {achievement.name}
                          </div>
                          <div className={`text-xs mt-1 line-clamp-2 ${selected ? 'text-white/70' : 'text-slate-500'}`}>
                            {achievement.description}
                          </div>
                          <div className={`text-xs mt-1.5 font-medium ${selected ? 'text-white/60' : 'text-slate-400'}`}>
                            {criteriaLabel(achievement.criteria_type)}
                            {achievement.criteria_value && ` ≥ ${achievement.criteria_value}`}
                          </div>
                        </div>
                        {selected && (
                          <div className="flex-shrink-0 w-5 h-5 rounded-full bg-white flex items-center justify-center">
                            <Check className="w-3 h-3 text-slate-900" />
                          </div>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Student filters */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Step 2 — Filter & select students
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <Input
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search by name or email…"
                    className="pl-9 h-10 rounded-xl border-slate-200 text-sm focus:ring-0 focus:border-slate-400"
                  />
                  {studentSearch && (
                    <button
                      onClick={() => setStudentSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <select
                  value={sourceType}
                  onChange={(e) => {
                    setSourceType(e.target.value as 'all' | 'event' | 'opportunity');
                    setSelectedEventId('');
                    setSelectedOpportunityId('');
                  }}
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm bg-white text-slate-700 focus:outline-none focus:border-slate-400 min-w-[180px]"
                >
                  <option value="all">All Students</option>
                  <option value="event">By Event</option>
                  <option value="opportunity">By Opportunity</option>
                </select>

                {sourceType === 'event' && (
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm bg-white text-slate-700 focus:outline-none focus:border-slate-400 min-w-[200px]"
                  >
                    <option value="">Select event…</option>
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                )}

                {sourceType === 'opportunity' && (
                  <select
                    value={selectedOpportunityId}
                    onChange={(e) => setSelectedOpportunityId(e.target.value)}
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm bg-white text-slate-700 focus:outline-none focus:border-slate-400 min-w-[200px]"
                  >
                    <option value="">Select opportunity…</option>
                    {opportunities.map((op) => (
                      <option key={op.id} value={op.id}>
                        {op.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Student list */}
            <div className="rounded-2xl border border-slate-100 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-100">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <div
                    onClick={toggleSelectAllVisible}
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all cursor-pointer ${
                      allVisibleSelected
                        ? 'bg-slate-900 border-slate-900'
                        : 'border-slate-300 bg-white hover:border-slate-500'
                    }`}
                  >
                    {allVisibleSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className="text-sm font-medium text-slate-700">
                    Select all{students.length > 0 ? ` (${students.length})` : ''}
                  </span>
                </label>
                {isStudentsLoading && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Loading…
                  </div>
                )}
              </div>

              {isStudentsLoading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="text-sm">Fetching students…</span>
                </div>
              ) : students.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-2 text-slate-400">
                  <Users className="w-8 h-8 opacity-40" />
                  <p className="text-sm">No students match your current filters.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50 max-h-[440px] overflow-y-auto">
                  {students.map((student) => {
                    const isSelected = selectedStudentIds.includes(student.id);
                    return (
                      <label
                        key={student.id}
                        className={`flex items-start gap-4 px-4 py-3.5 cursor-pointer transition-colors ${
                          isSelected ? 'bg-slate-50' : 'bg-white hover:bg-slate-50/60'
                        }`}
                      >
                        <div
                          onClick={() => toggleStudent(student.id)}
                          className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-slate-900 border-slate-900'
                              : 'border-slate-300 bg-white hover:border-slate-500'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div>
                              <p className="font-semibold text-sm text-slate-900 leading-snug">
                                {student.full_name}
                              </p>
                              <p className="text-xs text-slate-500 mt-0.5">{student.email}</p>
                            </div>
                            <div className="flex flex-wrap gap-1.5 text-xs flex-shrink-0">
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-medium">
                                {student.applications_count} apps
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 font-medium">
                                {student.events_count} events
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 font-medium">
                                {student.achievements_count} badges
                              </span>
                            </div>
                          </div>
                          {student.earned_achievement_names.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {student.earned_achievement_names.map((name) => (
                                <span
                                  key={`${student.id}-${name}`}
                                  className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-xs"
                                >
                                  {name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Confirm bar — shown only when something is selected */}
            {(selectedStudentIds.length > 0 || selectedAchievementIds.length > 0) && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-900">{selectedStudentIds.length}</span>{' '}
                  student{selectedStudentIds.length !== 1 ? 's' : ''} ·{' '}
                  <span className="font-semibold text-slate-900">{selectedAchievementIds.length}</span>{' '}
                  achievement{selectedAchievementIds.length !== 1 ? 's' : ''}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── TAB: Manage Achievements ── */}
        {activeTab === 'manage' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Manage Achievements</h2>
                <p className="text-sm text-slate-500 mt-0.5">Create, edit, or delete achievement badges.</p>
              </div>
            </div>

            {filteredAchievements.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center">
                <Trophy className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-900 mb-1">No achievements yet</p>
                <p className="text-xs text-slate-500 mb-4">
                  Create your first achievement to get started.
                </p>
                <Button
                  onClick={handleNew}
                  className="bg-slate-900 hover:bg-slate-800 text-white gap-2 h-9 px-4 rounded-lg text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Create Achievement
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredAchievements.map((achievement) => {
                  const IconComponent = getIconComponent(achievement.badge_icon);
                  return (
                    <Card key={achievement.id} className="p-5 border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 flex-1">
                            <div className="text-3xl flex-shrink-0">
                              <IconComponent className="w-8 h-8 text-slate-900" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-semibold text-sm text-slate-900 leading-snug">{achievement.name}</h3>
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{achievement.description}</p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 bg-slate-50 rounded-lg p-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">Criteria</span>
                            <span className="font-medium text-slate-900">{criteriaLabel(achievement.criteria_type)}</span>
                          </div>
                          {achievement.criteria_value && (
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-500">Threshold</span>
                              <span className="font-medium text-slate-900">{achievement.criteria_value}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">Awarded To</span>
                            <span className="font-medium text-slate-900">{achievement.assigned_count || 0} students</span>
                          </div>
                        </div>

                        <div className="flex gap-2 mt-auto">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(achievement)}
                            className="flex-1 h-8 rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 text-xs gap-1.5"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDeleteAchievementId(achievement.id)}
                            className="flex-1 h-8 rounded-lg border-red-100 text-red-500 hover:bg-red-50 hover:border-red-200 text-xs gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Create / Edit dialog ── */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {editingAchievement ? 'Edit Achievement' : 'Create Achievement'}
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500">
              Define how the achievement is earned and how it appears to students.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Achievement Name <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., First Application"
                className="h-10 rounded-xl border-slate-200 focus:ring-0 focus:border-slate-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 resize-none"
                placeholder="Explain what this achievement represents…"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Badge Icon</label>
              <IconPicker
                value={formData.badge_icon}
                onChange={(icon) => setFormData({ ...formData, badge_icon: icon })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Criteria Type</label>
                <select
                  value={formData.criteria_type}
                  onChange={(e) => setFormData({ ...formData, criteria_type: e.target.value })}
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm bg-white w-full focus:outline-none focus:border-slate-400"
                >
                  <option value="">Manual Award</option>
                  <option value="applications">Applications</option>
                  <option value="events">Events Attended</option>
                  <option value="sustainability">Sustainability</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Threshold Value</label>
                <Input
                  type="number"
                  min="1"
                  value={formData.criteria_value ?? ''}
                  onChange={(e) => setFormData({ ...formData, criteria_value: e.target.value ? Number(e.target.value) : null })}
                  placeholder="Leave empty for manual"
                  disabled={!formData.criteria_type}
                  className="h-10 rounded-xl border-slate-200 focus:ring-0 focus:border-slate-400 disabled:bg-slate-50 disabled:text-slate-400"
                />
              </div>
            </div>

            {!formData.criteria_type && (
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
                <p className="text-xs text-blue-900">
                  <strong>Manual Award:</strong> This achievement will be awarded manually by admins and won't be automatically tracked.
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2.5 mt-6">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={isSubmitting}
              className="h-10 px-5 rounded-xl border-slate-200 text-slate-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSubmitting}
              className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-sm gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {editingAchievement ? 'Update' : 'Create'}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Delete confirmation ── */}
      <AlertDialog open={deleteAchievementId !== null} onOpenChange={() => setDeleteAchievementId(null)}>
        <AlertDialogContent className="rounded-2xl max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-semibold">Delete achievement?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-slate-500">
              This will permanently remove the achievement and all student awards linked to it. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-end gap-2.5 mt-4">
            <AlertDialogCancel className="h-9 px-4 rounded-xl border-slate-200 text-slate-700 text-sm">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="h-9 px-4 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm shadow-sm"
            >
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
