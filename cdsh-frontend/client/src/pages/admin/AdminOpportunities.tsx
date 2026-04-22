import React, { useEffect, useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adminOpportunitiesAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Plus,
  Edit2,
  Trash2,
  Loader2,
  Search,
  AlertCircle,
  Check,
  Briefcase,
  Clock,
  MapPin,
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

interface Opportunity {
  id: number;
  title: string;
  description: string;
  category: string;
  type: string;
  deadline: string;
  location: string;
  status: string;
  created_at: string;
}

/**
 * Admin Opportunities Management Page - Enhanced UI/UX
 * Create, edit, and manage career and sustainability opportunities
 * Features: Advanced filtering, sorting, pagination, data export, opportunity statistics
 */
export default function AdminOpportunities() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);
  const [deleteOppId, setDeleteOppId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    type: 'career',
    deadline: '',
    location: '',
    status: 'open',
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Sorting state
  const [sortKey, setSortKey] = useState<string | null>('deadline');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    try {
      const response = await adminOpportunitiesAPI.getAll();
      setOpportunities(response.data);
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to fetch opportunities:', error);
      toast.error('Failed to load opportunities');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNew = () => {
    setEditingOpp(null);
    setFormData({
      title: '',
      description: '',
      category: '',
      type: 'career',
      deadline: '',
      location: '',
      status: 'open',
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (opp: Opportunity) => {
    setEditingOpp(opp);
    setFormData({
      title: opp.title,
      description: opp.description,
      category: opp.category,
      type: opp.type,
      deadline: opp.deadline.split('T')[0],
      location: opp.location,
      status: opp.status,
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.deadline) {
      toast.error('Title and deadline are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        deadline: new Date(formData.deadline).toISOString(),
      };

      if (editingOpp) {
        await adminOpportunitiesAPI.update(editingOpp.id, payload);
        toast.success('Opportunity updated successfully');
      } else {
        await adminOpportunitiesAPI.create(payload);
        toast.success('Opportunity created successfully');
      }
      setIsDialogOpen(false);
      setEditingOpp(null);
      await fetchOpportunities();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || 'Failed to save opportunity';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteOppId) return;

    try {
      await adminOpportunitiesAPI.delete(deleteOppId);
      toast.success('Opportunity deleted successfully');
      setDeleteOppId(null);
      await fetchOpportunities();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || 'Failed to delete opportunity';
      toast.error(errorMsg);
    }
  };

  // Filter data
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((opp) => {
      const searchMatch =
        opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        opp.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        opp.location.toLowerCase().includes(searchTerm.toLowerCase());

      const typeMatch = !filterValues.type || opp.type === filterValues.type;
      const statusMatch = !filterValues.status || opp.status === filterValues.status;
      const categoryMatch = !filterValues.category || opp.category === filterValues.category;

      let deadlineMatch = true;
      if (filterValues.deadline_from || filterValues.deadline_to) {
        const oppDeadline = new Date(opp.deadline);
        if (filterValues.deadline_from) {
          deadlineMatch = oppDeadline >= new Date(filterValues.deadline_from);
        }
        if (filterValues.deadline_to && deadlineMatch) {
          deadlineMatch = oppDeadline <= new Date(filterValues.deadline_to);
        }
      }

      return searchMatch && typeMatch && statusMatch && categoryMatch && deadlineMatch;
    });
  }, [opportunities, searchTerm, filterValues]);

  // Sort data
  const sortedOpportunities = useMemo(() => {
    const sorted = [...filteredOpportunities];

    if (sortKey && sortOrder) {
      sorted.sort((a, b) => {
        const aValue = a[sortKey as keyof Opportunity];
        const bValue = b[sortKey as keyof Opportunity];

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
  }, [filteredOpportunities, sortKey, sortOrder]);

  // Paginate data
  const totalPages = Math.ceil(sortedOpportunities.length / itemsPerPage);
  const paginatedOpportunities = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedOpportunities.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedOpportunities, currentPage, itemsPerPage]);

  const handleSort = (key: string, order: SortOrder) => {
    setSortKey(order ? key : null);
    setSortOrder(order);
    setCurrentPage(1);
  };

  // Calculate stats
  const stats = {
    total: opportunities.length,
    open: opportunities.filter(o => o.status === 'open').length,
    closed: opportunities.filter(o => o.status === 'closed').length,
    career: opportunities.filter(o => o.type === 'career').length,
    sustainability: opportunities.filter(o => o.type === 'sustainability').length,
    urgent: opportunities.filter(o => {
      const deadline = new Date(o.deadline);
      const today = new Date();
      const daysUntil = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntil <= 7 && daysUntil > 0;
    }).length,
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
          <h1 className="text-3xl font-bold text-slate-900">Opportunities</h1>
          <p className="text-slate-600 mt-1">Manage career and sustainability opportunities</p>
        </div>
        <Button
          onClick={handleNew}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Opportunity
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 border-0 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Total</p>
          <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
        </Card>
        <Card className="p-4 border-0 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Open</p>
          <p className="text-2xl font-bold text-green-600">{stats.open}</p>
        </Card>
        <Card className="p-4 border-0 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Career</p>
          <p className="text-2xl font-bold text-blue-600">{stats.career}</p>
        </Card>
        <Card className="p-4 border-0 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Urgent (≤7 days)</p>
          <p className="text-2xl font-bold text-orange-600">{stats.urgent}</p>
        </Card>
      </div>

      {/* Search and Advanced Filters */}
      <div className="space-y-4">
        <Card className="p-4 border-0 shadow-sm">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <Input
                placeholder="Search by title, category, or location..."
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
              id: 'type',
              label: 'Type',
              type: 'select',
              options: [
                { value: 'career', label: 'Career' },
                { value: 'sustainability', label: 'Sustainability' },
              ],
            },
            {
              id: 'status',
              label: 'Status',
              type: 'select',
              options: [
                { value: 'open', label: 'Open' },
                { value: 'closed', label: 'Closed' },
              ],
            },
            {
              id: 'category',
              label: 'Category',
              type: 'text',
              placeholder: 'e.g., Technology, Finance',
            },
            {
              id: 'deadline',
              label: 'Deadline Range',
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
          Showing <span className="font-semibold text-slate-900">{filteredOpportunities.length}</span> of{' '}
          <span className="font-semibold text-slate-900">{opportunities.length}</span> opportunities
        </div>
        <DataExportButton
          data={filteredOpportunities}
          filename="opportunities"
          columns={['id', 'title', 'category', 'type', 'deadline', 'status']}
        />
      </div>

      {/* Opportunities Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  <SortableHeader
                    label="Title"
                    sortKey="title"
                    currentSortKey={sortKey}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  <SortableHeader
                    label="Type"
                    sortKey="type"
                    currentSortKey={sortKey}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  <SortableHeader
                    label="Deadline"
                    sortKey="deadline"
                    currentSortKey={sortKey}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginatedOpportunities.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    <AlertCircle className="w-5 h-5 inline mr-2" />
                    No opportunities found matching your filters
                  </td>
                </tr>
              ) : (
                paginatedOpportunities.map((opp) => {
                  const deadline = new Date(opp.deadline);
                  const today = new Date();
                  const daysUntil = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                  const isUrgent = daysUntil <= 7 && daysUntil > 0;
                  const isPast = daysUntil <= 0;

                  return (
                    <tr key={opp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        <div>
                          <p className="font-semibold">{opp.title}</p>
                          {opp.description && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                              {opp.description}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium">
                          {opp.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            opp.type === 'career'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {opp.type === 'career' ? 'Career' : 'Sustainability'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <span>{deadline.toLocaleDateString()}</span>
                          {isUrgent && (
                            <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs font-medium">
                              {daysUntil}d left
                            </span>
                          )}
                          {isPast && (
                            <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">
                              Expired
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            opp.status === 'open'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {opp.status === 'open' ? 'Open' : 'Closed'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(opp)}
                            className="text-blue-600 hover:bg-blue-50"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteOppId(opp.id)}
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
      </Card>

      {/* Create/Edit Opportunity Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-170 overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingOpp ? 'Edit Opportunity' : 'Create New Opportunity'}
            </DialogTitle>
            <DialogDescription>
              {editingOpp ? 'Update opportunity details' : 'Add a new opportunity to the system'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Title *
              </label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Software Engineer Internship"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Opportunity description and details"
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Category *
                </label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Technology"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Type *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="career">Career</option>
                  <option value="sustainability">Sustainability</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Deadline *
                </label>
                <Input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Location
                </label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Remote, New York"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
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
                  {editingOpp ? 'Update' : 'Create'}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteOppId !== null} onOpenChange={(open) => !open && setDeleteOppId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Opportunity</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this opportunity? This action cannot be undone.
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
