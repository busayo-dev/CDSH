import React, { useEffect, useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adminApplicationsAPI, adminEventApplicationsAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Loader2,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  Edit2,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface OpportunityApplication {
  id: number;
  user_id: number;
  user_name: string;
  opportunity_id: number;
  opportunity_title: string;
  status: string;
  applied_at: string;
}

interface EventApplication {
  id: number;
  user_id: number;
  user_name: string;
  user_email?: string;
  event_id: number;
  event_title: string;
  status: string;
  registered_at: string;
  attended?: boolean;
}

type ApplicationType = 'opportunity' | 'event';

/**
 * Admin Applications Management Page
 * Review and manage student applications (both opportunities and events) with advanced features
 * Features: Tabbed interface, advanced filtering, sorting, pagination, data export
 */
export default function AdminApplications() {
  const [activeTab, setActiveTab] = useState<ApplicationType>('opportunity');
  
  // Opportunity Applications State
  const [opportunityApps, setOpportunityApps] = useState<OpportunityApplication[]>([]);
  const [eventApps, setEventApps] = useState<EventApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [selectedApp, setSelectedApp] = useState<OpportunityApplication | EventApplication | null>(null);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [deleteAppId, setDeleteAppId] = useState<number | null>(null);
  const [deleteAppType, setDeleteAppType] = useState<ApplicationType>('opportunity');
  const [isUpdating, setIsUpdating] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Sorting state
  const [sortKey, setSortKey] = useState<string | null>('applied_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const [oppResponse, eventResponse] = await Promise.all([
        adminApplicationsAPI.getAll(),
        adminEventApplicationsAPI.getAll(),
      ]);
      setOpportunityApps(oppResponse.data);
      setEventApps(eventResponse.data);
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
      toast.error('Failed to load applications');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = (app: OpportunityApplication | EventApplication, type: ApplicationType) => {
    setSelectedApp(app);
    setNewStatus(app.status);
    setDeleteAppType(type);
    setIsStatusDialogOpen(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedApp || !newStatus) return;

    setIsUpdating(true);
    try {
      const api = deleteAppType === 'opportunity' ? adminApplicationsAPI : adminEventApplicationsAPI;
      await api.updateStatus(selectedApp.id, newStatus);
      toast.success(`Application marked as ${newStatus}`);
      setIsStatusDialogOpen(false);
      setSelectedApp(null);
      await fetchApplications();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || 'Failed to update status';
      toast.error(errorMsg);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteAppId) return;

    try {
      const api = deleteAppType === 'opportunity' ? adminApplicationsAPI : adminEventApplicationsAPI;
      await api.delete(deleteAppId);
      toast.success('Application deleted successfully');
      setDeleteAppId(null);
      await fetchApplications();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || 'Failed to delete application';
      toast.error(errorMsg);
    }
  };

  // Get current applications based on active tab
  const currentApplications = activeTab === 'opportunity' ? opportunityApps : eventApps;

  // Filter data
  const filteredApplications = useMemo(() => {
    return currentApplications.filter((app) => {
      const searchMatch =
        app.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ('opportunity_title' in app && app.opportunity_title.toLowerCase().includes(searchTerm.toLowerCase())) ||
        ('event_title' in app && app.event_title.toLowerCase().includes(searchTerm.toLowerCase()));

      const statusMatch =
        !filterValues.status || app.status === filterValues.status;

      let dateMatch = true;
      const dateField = activeTab === 'opportunity' ? 'applied_at' : 'registered_at';
      if (filterValues.applied_from || filterValues.applied_to) {
        const appDate = new Date(app[dateField as keyof typeof app] as string);
        if (filterValues.applied_from) {
          dateMatch = appDate >= new Date(filterValues.applied_from);
        }
        if (filterValues.applied_to && dateMatch) {
          dateMatch = appDate <= new Date(filterValues.applied_to);
        }
      }

      return searchMatch && statusMatch && dateMatch;
    });
  }, [currentApplications, searchTerm, filterValues, activeTab]);

  // Sort data
  const sortedApplications = useMemo(() => {
    const sorted = [...filteredApplications];

    if (sortKey && sortOrder) {
      sorted.sort((a, b) => {
        const aValue = a[sortKey as keyof typeof a];
        const bValue = b[sortKey as keyof typeof b];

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
  }, [filteredApplications, sortKey, sortOrder]);

  // Paginate data
  const totalPages = Math.ceil(sortedApplications.length / itemsPerPage);
  const paginatedApplications = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedApplications.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedApplications, currentPage, itemsPerPage]);

  const handleSort = (key: string, order: SortOrder) => {
    setSortKey(order ? key : null);
    setSortOrder(order);
    setCurrentPage(1);
  };

  const handleTabChange = (tab: ApplicationType) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSearchTerm('');
    setFilterValues({});
    setSortKey('applied_at');
    setSortOrder('desc');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  const opportunityStats = {
    total: opportunityApps.length,
    pending: opportunityApps.filter((a) => a.status === 'pending').length,
    accepted: opportunityApps.filter((a) => a.status === 'accepted').length,
    rejected: opportunityApps.filter((a) => a.status === 'rejected').length,
  };

  const eventStats = {
    total: eventApps.length,
    pending: eventApps.filter((a) => a.status === 'pending').length,
    accepted: eventApps.filter((a) => a.status === 'accepted').length,
    rejected: eventApps.filter((a) => a.status === 'rejected').length,
  };

  const stats = activeTab === 'opportunity' ? opportunityStats : eventStats;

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
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Applications</h1>
        <p className="text-slate-600 mt-1">Review and manage student applications for opportunities and events</p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => handleTabChange(value as ApplicationType)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="opportunity" className="flex items-center gap-2">
            Opportunities
            <span className="ml-2 px-2 py-1 text-xs font-semibold bg-slate-200 text-slate-700 rounded-full">
              {opportunityStats.total}
            </span>
          </TabsTrigger>
          <TabsTrigger value="event" className="flex items-center gap-2">
            Events
            <span className="ml-2 px-2 py-1 text-xs font-semibold bg-slate-200 text-slate-700 rounded-full">
              {eventStats.total}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="opportunity" className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 border-0 shadow-sm">
              <p className="text-sm text-slate-600 mb-1">Total</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            </Card>
            <Card className="p-4 border-0 shadow-sm">
              <p className="text-sm text-slate-600 mb-1">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </Card>
            <Card className="p-4 border-0 shadow-sm">
              <p className="text-sm text-slate-600 mb-1">Accepted</p>
              <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
            </Card>
            <Card className="p-4 border-0 shadow-sm">
              <p className="text-sm text-slate-600 mb-1">Rejected</p>
              <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
            </Card>
          </div>

          {/* Search and Filters */}
          <div className="space-y-4">
            <Card className="p-4 border-0 shadow-sm">
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <Input
                    placeholder="Search by student name or opportunity..."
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
                  id: 'status',
                  label: 'Application Status',
                  type: 'select',
                  options: [
                    { value: 'pending', label: 'Pending' },
                    { value: 'accepted', label: 'Accepted' },
                    { value: 'rejected', label: 'Rejected' },
                  ],
                },
                {
                  id: 'applied',
                  label: 'Application Date Range',
                  type: 'dateRange',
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
              Showing <span className="font-semibold text-slate-900">{filteredApplications.length}</span> of{' '}
              <span className="font-semibold text-slate-900">{currentApplications.length}</span> applications
            </div>
            <DataExportButton
              data={filteredApplications}
              filename="opportunity_applications"
              columns={['id', 'user_name', 'opportunity_title', 'status', 'applied_at']}
            />
          </div>

          {/* Applications Table */}
          <ApplicationsTable
            applications={paginatedApplications as OpportunityApplication[]}
            type="opportunity"
            sortKey={sortKey}
            sortOrder={sortOrder}
            onSort={handleSort}
            onStatusChange={(app) => handleStatusChange(app, 'opportunity')}
            onDelete={(id) => {
              setDeleteAppId(id);
              setDeleteAppType('opportunity');
            }}
            getStatusIcon={getStatusIcon}
            getStatusColor={getStatusColor}
          />

          {/* Pagination */}
          {filteredApplications.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredApplications.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          )}
        </TabsContent>

        <TabsContent value="event" className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 border-0 shadow-sm">
              <p className="text-sm text-slate-600 mb-1">Total</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            </Card>
            <Card className="p-4 border-0 shadow-sm">
              <p className="text-sm text-slate-600 mb-1">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </Card>
            <Card className="p-4 border-0 shadow-sm">
              <p className="text-sm text-slate-600 mb-1">Accepted</p>
              <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
            </Card>
            <Card className="p-4 border-0 shadow-sm">
              <p className="text-sm text-slate-600 mb-1">Rejected</p>
              <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
            </Card>
          </div>

          {/* Search and Filters */}
          <div className="space-y-4">
            <Card className="p-4 border-0 shadow-sm">
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <Input
                    placeholder="Search by student name or event..."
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
                  id: 'status',
                  label: 'Application Status',
                  type: 'select',
                  options: [
                    { value: 'pending', label: 'Pending' },
                    { value: 'accepted', label: 'Accepted' },
                    { value: 'rejected', label: 'Rejected' },
                  ],
                },
                {
                  id: 'applied',
                  label: 'Registration Date Range',
                  type: 'dateRange',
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
              Showing <span className="font-semibold text-slate-900">{filteredApplications.length}</span> of{' '}
              <span className="font-semibold text-slate-900">{currentApplications.length}</span> applications
            </div>
            <DataExportButton
              data={filteredApplications}
              filename="event_applications"
              columns={['id', 'user_name', 'event_title', 'status', 'registered_at']}
            />
          </div>

          {/* Applications Table */}
          <ApplicationsTable
            applications={paginatedApplications as EventApplication[]}
            type="event"
            sortKey={sortKey}
            sortOrder={sortOrder}
            onSort={handleSort}
            onStatusChange={(app) => handleStatusChange(app, 'event')}
            onDelete={(id) => {
              setDeleteAppId(id);
              setDeleteAppType('event');
            }}
            getStatusIcon={getStatusIcon}
            getStatusColor={getStatusColor}
          />

          {/* Pagination */}
          {filteredApplications.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredApplications.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Status Update Dialog */}
      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Application Status</DialogTitle>
            <DialogDescription>
              Change the status of this application
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {selectedApp && (
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-600">
                  <strong>{selectedApp.user_name}</strong> - {
                    deleteAppType === 'opportunity' 
                      ? (selectedApp as OpportunityApplication).opportunity_title
                      : (selectedApp as EventApplication).event_title
                  }
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                New Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 justify-end mt-6">
            <Button
              variant="outline"
              onClick={() => setIsStatusDialogOpen(false)}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateStatus}
              disabled={isUpdating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Status'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteAppId !== null} onOpenChange={(open) => !open && setDeleteAppId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Application</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this application? This action cannot be undone.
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

interface ApplicationsTableProps {
  applications: OpportunityApplication[] | EventApplication[];
  type: ApplicationType;
  sortKey: string | null;
  sortOrder: SortOrder;
  onSort: (key: string, order: SortOrder) => void;
  onStatusChange: (app: OpportunityApplication | EventApplication) => void;
  onDelete: (id: number) => void;
  getStatusIcon: (status: string) => React.ReactNode;
  getStatusColor: (status: string) => string;
}

function ApplicationsTable({
  applications,
  type,
  sortKey,
  sortOrder,
  onSort,
  onStatusChange,
  onDelete,
  getStatusIcon,
  getStatusColor,
}: ApplicationsTableProps) {
  const dateField = type === 'opportunity' ? 'applied_at' : 'registered_at';
  const titleField = type === 'opportunity' ? 'opportunity_title' : 'event_title';
  const dateLabel = type === 'opportunity' ? 'Applied' : 'Registered';

  return (
    <Card className="border-0 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                <SortableHeader
                  label="Student"
                  sortKey="user_name"
                  currentSortKey={sortKey}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                <SortableHeader
                  label={type === 'opportunity' ? 'Opportunity' : 'Event'}
                  sortKey={titleField}
                  currentSortKey={sortKey}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                <SortableHeader
                  label={dateLabel}
                  sortKey={dateField}
                  currentSortKey={sortKey}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                <SortableHeader
                  label="Status"
                  sortKey="status"
                  currentSortKey={sortKey}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {applications.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  No applications found matching your filters
                </td>
              </tr>
            ) : (
              applications.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">
                    {app.user_name}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {type === 'opportunity' 
                      ? (app as OpportunityApplication).opportunity_title
                      : (app as EventApplication).event_title}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {new Date(app[dateField as keyof typeof app] as string).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(app.status)}
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          app.status
                        )}`}
                      >
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onStatusChange(app)}
                        className="text-blue-600 hover:bg-blue-50"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(app.id)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
