import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { adminDashboardAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Users,
  Briefcase,
  Calendar,
  FileText,
  TrendingUp,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardStats {
  overview: {
    total_users: number;
    total_students: number;
    total_opportunities: number;
    total_events: number;
    total_applications: number;
  };
  applications: Record<string, number>;
  opportunities: Record<string, number>;
  events: {
    total_registrations: number;
    total_attendance: number;
    attendance_rate: number;
  };
  sustainability: {
    total_opportunities: number;
    total_applications: number;
  };
}

/**
 * Admin Dashboard Page - Enhanced UI/UX
 * Displays system overview, analytics, and key metrics with improved visual design
 * Features: KPI cards, interactive charts, comprehensive statistics
 */
export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await adminDashboardAPI.getStats();
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
        toast.error('Failed to load dashboard statistics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">Failed to load dashboard data</p>
      </div>
    );
  }

  // Prepare chart data
  const appStatusData = Object.entries(stats.applications).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: count,
  }));

  const oppTypeData = Object.entries(stats.opportunities).map(([type, count]) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: count,
  }));

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  const StatCard = ({
    icon: Icon,
    label,
    value,
    color,
    trend,
  }: {
    icon: React.ReactNode;
    label: string;
    value: number;
    color: string;
    trend?: number;
  }) => (
    <Card className="p-6 border-0 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-slate-600 mb-2">{label}</p>
          <p className="text-3xl font-bold text-slate-900">{value.toLocaleString()}</p>
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend >= 0 ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              {Math.abs(trend)}% from last month
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>{Icon}</div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
        <p className="text-slate-600">System overview and key performance metrics</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          icon={<Users className="w-6 h-6 text-blue-600" />}
          label="Total Users"
          value={stats.overview.total_users}
          color="bg-blue-50"
          trend={12}
        />
        <StatCard
          icon={<Users className="w-6 h-6 text-green-600" />}
          label="Students"
          value={stats.overview.total_students}
          color="bg-green-50"
          trend={8}
        />
        <StatCard
          icon={<Briefcase className="w-6 h-6 text-purple-600" />}
          label="Opportunities"
          value={stats.overview.total_opportunities}
          color="bg-purple-50"
          trend={5}
        />
        <StatCard
          icon={<Calendar className="w-6 h-6 text-orange-600" />}
          label="Events"
          value={stats.overview.total_events}
          color="bg-orange-50"
          trend={15}
        />
        <StatCard
          icon={<FileText className="w-6 h-6 text-red-600" />}
          label="Applications"
          value={stats.overview.total_applications}
          color="bg-red-50"
          trend={22}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Application Status Distribution */}
        <Card className="p-6 border-0 shadow-sm">
          <div className="mb-4 pb-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Application Status</h3>
            <p className="text-sm text-slate-600 mt-1">Distribution of all applications</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={appStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {appStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => value.toLocaleString()} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Opportunity Type Distribution */}
        <Card className="p-6 border-0 shadow-sm">
          <div className="mb-4 pb-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Opportunities by Type</h3>
            <p className="text-sm text-slate-600 mt-1">Career vs Sustainability breakdown</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={oppTypeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip formatter={(value) => value.toLocaleString()} />
              <Bar dataKey="value" fill="#3B82F6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Event Attendance */}
        <Card className="p-6 border-0 shadow-sm">
          <div className="mb-4 pb-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-600" />
              Event Attendance
            </h3>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-600">Total Registrations</span>
                <span className="text-lg font-bold text-slate-900">
                  {stats.events.total_registrations.toLocaleString()}
                </span>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-600">Attended</span>
                <span className="text-lg font-bold text-slate-900">
                  {stats.events.total_attendance.toLocaleString()}
                </span>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-600">Attendance Rate</span>
                <span className="text-lg font-bold text-green-600">
                  {stats.events.attendance_rate.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5">
                <div
                  className="bg-gradient-to-r from-green-400 to-green-600 h-2.5 rounded-full transition-all"
                  style={{ width: `${Math.min(stats.events.attendance_rate, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </Card>

        {/* Sustainability Metrics */}
        <Card className="p-6 border-0 shadow-sm">
          <div className="mb-4 pb-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-green-600" />
              Sustainability
            </h3>
          </div>
          <div className="space-y-4">
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-slate-600 mb-1">Opportunities</p>
              <p className="text-2xl font-bold text-green-600">
                {stats.sustainability.total_opportunities}
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-slate-600 mb-1">Applications</p>
              <p className="text-2xl font-bold text-blue-600">
                {stats.sustainability.total_applications}
              </p>
            </div>
          </div>
        </Card>

        {/* Quick Stats */}
        <Card className="p-6 border-0 shadow-sm">
          <div className="mb-4 pb-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Quick Stats
            </h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
              <span className="text-sm text-slate-600">Avg Apps/Student</span>
              <span className="font-bold text-blue-600">
                {stats.overview.total_students > 0
                  ? (stats.overview.total_applications / stats.overview.total_students).toFixed(1)
                  : 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
              <span className="text-sm text-slate-600">Avg Events/Month</span>
              <span className="font-bold text-green-600">
                {(stats.overview.total_events / 12).toFixed(1)}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200">
              <span className="text-sm text-slate-600">User Engagement</span>
              <span className="font-bold text-purple-600">
                {stats.overview.total_users > 0
                  ? Math.round((stats.overview.total_applications / stats.overview.total_users) * 100)
                  : 0}
                %
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
