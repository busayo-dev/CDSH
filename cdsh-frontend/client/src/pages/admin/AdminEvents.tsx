import React, { useEffect, useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adminEventsAPI, adminEventApplicationsAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Plus,
  Edit2,
  Trash2,
  Loader2,
  Search,
  Calendar,
  MapPin,
  Users,
  Check,
  BarChart3,
  AlertCircle,
} from 'lucide-react';
import AdvancedFilter from '@/components/AdvancedFilter';
import Pagination from '@/components/Pagination';
import SortableHeader, { SortOrder } from '@/components/SortableHeader';
import DataExportButton from '@/components/DataExportButton';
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

interface Event {
  id: number;
  title: string;
  description: string;
  event_date: string;
  location: string;
  max_participants: number | null;
  created_at: string;
}

interface EventStats {
  [key: number]: {
    total: number;
    accepted: number;
    pending: number;
    rejected: number;
  };
}

/**
 * Safely parse a backend date string that may lack a timezone suffix.
 * Returns null if the string is missing or unparseable.
 */
function parseEventDate(dateStr: string | undefined | null): Date | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Admin Events Management Page - Enhanced UI/UX
 * Create, edit, and manage system events with registration statistics
 * Features: Advanced filtering, sorting, pagination, data export, registration stats
 */
export default function AdminEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [eventStats, setEventStats] = useState<EventStats>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [deleteEventId, setDeleteEventId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    max_participants: '',
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Sorting state
  const [sortKey, setSortKey] = useState<string | null>('event_date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  useEffect(() => {
    fetchEventsAndStats();
  }, []);

  const fetchEventsAndStats = async () => {
    try {
      setIsLoading(true);
      const eventsRes = await adminEventsAPI.getAll();
      setEvents(eventsRes.data);

      // Fetch stats for each event
      const stats: EventStats = {};
      for (const event of eventsRes.data) {
        try {
          const statsRes = await adminEventApplicationsAPI.getByEvent(event.id);
          stats[event.id] = {
            total: statsRes.data.total_applications,
            accepted: statsRes.data.accepted_count,
            pending: statsRes.data.pending_count,
            rejected: statsRes.data.rejected_count,
          };
        } catch (error) {
          stats[event.id] = { total: 0, accepted: 0, pending: 0, rejected: 0 };
        }
      }
      setEventStats(stats);
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to fetch events:', error);
      toast.error('Failed to load events');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNew = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      date: '',
      time: '',
      location: '',
      max_participants: '',
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    const parsed = parseEventDate(event.event_date);
    const datePart = parsed
      ? parsed.toLocaleDateString('en-CA') // yields YYYY-MM-DD in local time
      : '';
    const timePart = parsed
      ? parsed.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) // HH:MM
      : '';
    setFormData({
      title: event.title,
      description: event.description,
      date: datePart,
      time: timePart,
      location: event.location,
      max_participants: event.max_participants ? String(event.max_participants) : '',
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.date) {
      toast.error('Title and date are required');
      return;
    }

    setIsSubmitting(true);
    try {
      // Combine date + time into a datetime string the backend expects.
      // If no time provided, default to 00:00.
      const timeStr = formData.time || '00:00';
      const combinedDatetime = `${formData.date}T${timeStr}:00`;

      const payload = {
        title: formData.title,
        description: formData.description,
        event_date: combinedDatetime,
        location: formData.location,
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
      };

      if (editingEvent) {
        await adminEventsAPI.update(editingEvent.id, payload);
        toast.success('Event updated successfully');
      } else {
        await adminEventsAPI.create(payload);
        toast.success('Event created successfully');
      }
      setIsDialogOpen(false);
      setEditingEvent(null);
      await fetchEventsAndStats();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || 'Failed to save event';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteEventId) return;

    try {
      await adminEventsAPI.delete(deleteEventId);
      toast.success('Event deleted successfully');
      setDeleteEventId(null);
      await fetchEventsAndStats();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || 'Failed to delete event';
      toast.error(errorMsg);
    }
  };

  // Filter data
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchMatch =
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase());

      let dateMatch = true;
      if (filterValues.date_from || filterValues.date_to) {
        const eventDate = parseEventDate(event.event_date);
        if (!eventDate) return false;
        if (filterValues.date_from) {
          dateMatch = eventDate >= new Date(filterValues.date_from);
        }
        if (filterValues.date_to && dateMatch) {
          dateMatch = eventDate <= new Date(filterValues.date_to);
        }
      }

      const locationMatch =
        !filterValues.location ||
        event.location.toLowerCase().includes(filterValues.location.toLowerCase());

      let participantMatch = true;
      if (filterValues.has_capacity) {
        participantMatch =
          filterValues.has_capacity === 'limited'
            ? event.max_participants !== null
            : event.max_participants === null;
      }

      return searchMatch && dateMatch && locationMatch && participantMatch;
    });
  }, [events, searchTerm, filterValues]);

  // Sort data
  const sortedEvents = useMemo(() => {
    const sorted = [...filteredEvents];

    if (sortKey && sortOrder) {
      sorted.sort((a, b) => {
        const aValue = a[sortKey as keyof Event];
        const bValue = b[sortKey as keyof Event];

        if (aValue === bValue) return 0;

        let comparison = 0;
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          comparison = aValue.localeCompare(bValue);
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    return sorted;
  }, [filteredEvents, sortKey, sortOrder]);

  // Paginate data
  const totalPages = Math.ceil(sortedEvents.length / itemsPerPage);
  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedEvents.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedEvents, currentPage, itemsPerPage]);

  const handleSort = (key: string, order: SortOrder) => {
    setSortKey(order ? key : null);
    setSortOrder(order);
    setCurrentPage(1);
  };

  // Calculate overall stats
  const totalStats = {
    total: events.length,
    upcoming: events.filter(e => {
      const d = parseEventDate(e.event_date);
      return d ? d > new Date() : false;
    }).length,
    withCapacity: events.filter(e => e.max_participants !== null).length,
    totalRegistrations: Object.values(eventStats).reduce((sum, s) => sum + s.total, 0),
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Events</h1>
          <p className="text-slate-600 mt-1">Manage system events and track registrations</p>
        </div>
        <Button
          onClick={handleNew}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Event
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 border-0 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Total Events</p>
          <p className="text-2xl font-bold text-slate-900">{totalStats.total}</p>
        </Card>
        <Card className="p-4 border-0 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Upcoming</p>
          <p className="text-2xl font-bold text-blue-600">{totalStats.upcoming}</p>
        </Card>
        <Card className="p-4 border-0 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">With Capacity Limit</p>
          <p className="text-2xl font-bold text-purple-600">{totalStats.withCapacity}</p>
        </Card>
        <Card className="p-4 border-0 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Total Registrations</p>
          <p className="text-2xl font-bold text-green-600">{totalStats.totalRegistrations}</p>
        </Card>
      </div>

      {/* Search and Advanced Filters */}
      <div className="space-y-4">
        <Card className="p-4 border-0 shadow-sm">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <Input
                placeholder="Search by title or location..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
          </div>
        </Card>

        <AdvancedFilter
          filters={[
            {
              id: 'date',
              label: 'Event Date Range',
              type: 'dateRange',
            },
            {
              id: 'location',
              label: 'Location',
              type: 'text',
              placeholder: 'e.g., Conference Hall A',
            },
            {
              id: 'has_capacity',
              label: 'Participant Capacity',
              type: 'select',
              options: [
                { value: 'limited', label: 'Limited' },
                { value: 'unlimited', label: 'Unlimited' },
              ],
            },
          ]}
          onFilterChange={(values) => {
            setFilterValues(values);
            setCurrentPage(1);
          }}
          onReset={() => {
            setFilterValues({});
            setCurrentPage(1);
          }}
        />
      </div>

      {/* Results Summary and Export */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-600">
          Showing <span className="font-semibold text-slate-900">{filteredEvents.length}</span> of{' '}
          <span className="font-semibold text-slate-900">{events.length}</span> events
        </div>
        <DataExportButton
          data={filteredEvents}
          filename="events"
          columns={['id', 'title', 'date', 'location', 'max_participants']}
        />
      </div>

      {/* Events Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  <SortableHeader
                    label="Event Title"
                    sortKey="title"
                    currentSortKey={sortKey}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  <SortableHeader
                    label="Date"
                    sortKey="date"
                    currentSortKey={sortKey}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Location
                </th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">
                  Capacity
                </th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">
                  Registrations
                </th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginatedEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    <AlertCircle className="w-5 h-5 inline mr-2" />
                    No events found matching your filters
                  </td>
                </tr>
              ) : (
                paginatedEvents.map((event) => {
                  const stats = eventStats[event.id] || { total: 0, accepted: 0, pending: 0, rejected: 0 };
                  const eventDate = parseEventDate(event.event_date);
                  const isUpcoming = eventDate ? eventDate > new Date() : false;
                  const isFull = event.max_participants && stats.accepted >= event.max_participants;

                  return (
                    <tr key={event.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        <div>
                          <p className="font-semibold">{event.title}</p>
                          {event.description && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                              {event.description}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          {eventDate ? eventDate.toLocaleDateString() : 'Date TBD'}
                          {isUpcoming && (
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                              Upcoming
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-slate-400" />
                          {event.location || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-center">
                        {event.max_participants ? (
                          <div className="flex items-center justify-center gap-2">
                            <Users className="w-4 h-4 text-slate-400" />
                            <span className={isFull ? 'text-red-600 font-semibold' : 'text-slate-900'}>
                              {event.max_participants}
                            </span>
                            {isFull && (
                              <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">
                                Full
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500">Unlimited</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-center">
                        <div className="flex items-center justify-center gap-3">
                          <div className="text-center">
                            <p className="text-xs text-slate-600">Total</p>
                            <p className="text-lg font-semibold text-slate-900">{stats.total}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-green-600">Accepted</p>
                            <p className="text-lg font-semibold text-green-600">{stats.accepted}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-yellow-600">Pending</p>
                            <p className="text-lg font-semibold text-yellow-600">{stats.pending}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(event)}
                            className="text-blue-600 hover:bg-blue-50"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteEventId(event.id)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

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
      </Card>

      {/* Create/Edit Event Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingEvent ? 'Edit Event' : 'Create New Event'}
            </DialogTitle>
            <DialogDescription>
              {editingEvent ? 'Update event details' : 'Add a new event to the system'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Event Title *
              </label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Tech Conference 2024"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Event description and details"
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Date *
                </label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Time
                </label>
                <Input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Location
                </label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Conference Hall A"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Max Participants (Optional)
                </label>
                <Input
                  type="number"
                  value={formData.max_participants}
                  onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                  placeholder="Leave empty for unlimited"
                  min="1"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Leave empty for unlimited attendance.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end mt-6">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  {editingEvent ? 'Update' : 'Create'}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteEventId !== null} onOpenChange={(open) => !open && setDeleteEventId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Event</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this event? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}