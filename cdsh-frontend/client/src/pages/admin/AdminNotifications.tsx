import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adminNotificationsAPI, adminUsersAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Send,
  Loader2,
  Bell,
  Users,
  User,
  Check,
  Search,
  AlertCircle,
  Info,
  AlertTriangle,
  CheckCircle,
  MessageSquare,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
}

/**
 * Admin Notifications Management Page - Enhanced UI/UX
 * Send broadcast and targeted notifications to users
 * Design: Modern tab-based interface with improved visual hierarchy
 */
export default function AdminNotifications() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [isBroadcastDialogOpen, setIsBroadcastDialogOpen] = useState(false);
  const [isUserNotificationDialogOpen, setIsUserNotificationDialogOpen] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [broadcastData, setBroadcastData] = useState({
    title: '',
    message: '',
    type: 'info',
  });
  const [userNotificationData, setUserNotificationData] = useState({
    title: '',
    message: '',
    type: 'info',
  });

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const response = await adminUsersAPI.getAll();
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleBroadcast = async () => {
    if (!broadcastData.title.trim() || !broadcastData.message.trim()) {
      toast.error('Title and message are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await adminNotificationsAPI.broadcast(
        broadcastData.title,
        broadcastData.message,
        broadcastData.type
      );
      toast.success(response.data.msg);
      setIsBroadcastDialogOpen(false);
      setBroadcastData({ title: '', message: '', type: 'info' });
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || 'Failed to send broadcast';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendToUser = async () => {
    if (!selectedUser) {
      toast.error('Please select a user');
      return;
    }

    if (!userNotificationData.title.trim() || !userNotificationData.message.trim()) {
      toast.error('Title and message are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await adminNotificationsAPI.sendToUser(
        selectedUser.id,
        userNotificationData.title,
        userNotificationData.message,
        userNotificationData.type
      );
      toast.success(response.data.msg);
      setIsUserNotificationDialogOpen(false);
      setSelectedUser(null);
      setUserNotificationData({ title: '', message: '', type: 'info' });
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || 'Failed to send notification';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter users based on search
  const filteredUsers = users.filter(
    (user) =>
      user.full_name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'alert':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'message':
        return <MessageSquare className="w-5 h-5 text-blue-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'alert':
        return 'bg-orange-50 border-orange-200';
      case 'message':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
        <p className="text-slate-600 mt-1">Send notifications to users across the system</p>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 border-0 shadow-sm border-l-4 border-l-blue-600">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-blue-600 mt-1" />
            <div>
              <p className="font-semibold text-slate-900">Broadcast Notifications</p>
              <p className="text-sm text-slate-600">Send messages to all users at once</p>
            </div>
          </div>
        </Card>
        <Card className="p-4 border-0 shadow-sm border-l-4 border-l-green-600">
          <div className="flex items-start gap-3">
            <User className="w-5 h-5 text-green-600 mt-1" />
            <div>
              <p className="font-semibold text-slate-900">Individual Notifications</p>
              <p className="text-sm text-slate-600">Send targeted messages to specific users</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="broadcast" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="broadcast" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Broadcast
          </TabsTrigger>
          <TabsTrigger value="individual" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            Individual
          </TabsTrigger>
        </TabsList>

        {/* Broadcast Tab */}
        <TabsContent value="broadcast" className="space-y-6">
          <Card className="p-6 border-0 shadow-sm">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-200">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Bell className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    Broadcast Notification
                  </h2>
                  <p className="text-sm text-slate-600">
                    Send a notification to all users in the system
                  </p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Notification Title *
                  </label>
                  <Input
                    value={broadcastData.title}
                    onChange={(e) =>
                      setBroadcastData({ ...broadcastData, title: e.target.value })
                    }
                    placeholder="e.g., System Maintenance Scheduled"
                    maxLength={100}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {broadcastData.title.length}/100 characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    value={broadcastData.message}
                    onChange={(e) =>
                      setBroadcastData({ ...broadcastData, message: e.target.value })
                    }
                    placeholder="Enter your notification message"
                    rows={6}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {broadcastData.message.length} characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Notification Type
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { value: 'info', label: 'Info', icon: Info },
                      { value: 'success', label: 'Success', icon: CheckCircle },
                      { value: 'alert', label: 'Alert', icon: AlertTriangle },
                      { value: 'message', label: 'Message', icon: MessageSquare },
                    ].map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        onClick={() => setBroadcastData({ ...broadcastData, type: value })}
                        className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                          broadcastData.type === value
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Preview */}
              {broadcastData.title && broadcastData.message && (
                <div className={`p-4 rounded-lg border mb-6 ${getNotificationColor(broadcastData.type)}`}>
                  <div className="flex items-start gap-3">
                    {getNotificationIcon(broadcastData.type)}
                    <div>
                      <p className="font-semibold text-slate-900">{broadcastData.title}</p>
                      <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">
                        {broadcastData.message}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={() => setIsBroadcastDialogOpen(true)}
                disabled={!broadcastData.title.trim() || !broadcastData.message.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Send className="w-4 h-4 mr-2" />
                Send to All Users
              </Button>
            </div>
          </Card>
        </TabsContent>

        {/* Individual Tab */}
        <TabsContent value="individual" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* User Selection Panel */}
            <Card className="border-0 shadow-sm p-6 lg:col-span-1">
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-200">
                <Users className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-slate-900">Select User</h3>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={loadUsers}
                  disabled={isLoadingUsers}
                  variant="outline"
                  className="w-full"
                >
                  {isLoadingUsers ? (
                    <>
                      <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <Users className="w-4 h-4 mr-2" />
                      Load Users
                    </>
                  )}
                </Button>

                {users.length > 0 && (
                  <>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <Input
                        placeholder="Search users..."
                        value={userSearchTerm}
                        onChange={(e) => setUserSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>

                    <div className="max-h-96 overflow-y-auto border border-slate-200 rounded-lg">
                      {filteredUsers.length === 0 ? (
                        <div className="p-4 text-center text-slate-500">
                          <AlertCircle className="w-5 h-5 inline mb-2" />
                          <p className="text-sm">No users found</p>
                        </div>
                      ) : (
                        <div className="divide-y">
                          {filteredUsers.map((user) => (
                            <button
                              key={user.id}
                              onClick={() => setSelectedUser(user)}
                              className={`w-full text-left px-4 py-3 transition-colors ${
                                selectedUser?.id === user.id
                                  ? 'bg-green-50 border-l-4 border-l-green-600'
                                  : 'hover:bg-slate-50'
                              }`}
                            >
                              <p className="font-medium text-slate-900 text-sm">
                                {user.full_name}
                              </p>
                              <p className="text-xs text-slate-600">{user.email}</p>
                              <p className="text-xs text-slate-500 mt-1">
                                {user.role === 'admin' ? '👨‍💼 Admin' : '👤 Student'}
                              </p>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Notification Form Panel */}
            <Card className="border-0 shadow-sm p-6 lg:col-span-2">
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-200">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-slate-900">Compose Message</h3>
              </div>

              {selectedUser ? (
                <div className="space-y-4">
                  {/* Selected User Info */}
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-900">
                      <strong>Recipient:</strong> {selectedUser.full_name} ({selectedUser.email})
                    </p>
                  </div>

                  {/* Notification Form */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Notification Title *
                    </label>
                    <Input
                      value={userNotificationData.title}
                      onChange={(e) =>
                        setUserNotificationData({ ...userNotificationData, title: e.target.value })
                      }
                      placeholder="e.g., Application Status Update"
                      maxLength={100}
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      {userNotificationData.title.length}/100 characters
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Message *
                    </label>
                    <textarea
                      value={userNotificationData.message}
                      onChange={(e) =>
                        setUserNotificationData({ ...userNotificationData, message: e.target.value })
                      }
                      placeholder="Enter your notification message"
                      rows={5}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      {userNotificationData.message.length} characters
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Notification Type
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: 'info', label: 'Info', icon: Info },
                        { value: 'success', label: 'Success', icon: CheckCircle },
                        { value: 'alert', label: 'Alert', icon: AlertTriangle },
                        { value: 'message', label: 'Message', icon: MessageSquare },
                      ].map(({ value, label, icon: Icon }) => (
                        <button
                          key={value}
                          onClick={() =>
                            setUserNotificationData({ ...userNotificationData, type: value })
                          }
                          className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                            userNotificationData.type === value
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-sm font-medium">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preview */}
                  {userNotificationData.title && userNotificationData.message && (
                    <div
                      className={`p-4 rounded-lg border ${getNotificationColor(
                        userNotificationData.type
                      )}`}
                    >
                      <div className="flex items-start gap-3">
                        {getNotificationIcon(userNotificationData.type)}
                        <div>
                          <p className="font-semibold text-slate-900">
                            {userNotificationData.title}
                          </p>
                          <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">
                            {userNotificationData.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={() => setIsUserNotificationDialogOpen(true)}
                    disabled={
                      !userNotificationData.title.trim() || !userNotificationData.message.trim()
                    }
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send Notification
                  </Button>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500">
                  <User className="w-12 h-12 inline mb-3 opacity-30" />
                  <p className="text-sm">Select a user to compose a message</p>
                </div>
              )}
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Broadcast Confirmation Dialog */}
      <Dialog open={isBroadcastDialogOpen} onOpenChange={setIsBroadcastDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Broadcast</DialogTitle>
            <DialogDescription>
              This notification will be sent to all users in the system
            </DialogDescription>
          </DialogHeader>

          <div className={`p-4 rounded-lg border ${getNotificationColor(broadcastData.type)}`}>
            <div className="flex items-start gap-3">
              {getNotificationIcon(broadcastData.type)}
              <div>
                <p className="font-semibold text-slate-900">{broadcastData.title}</p>
                <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">
                  {broadcastData.message}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => setIsBroadcastDialogOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleBroadcast}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Broadcast
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Individual Notification Confirmation Dialog */}
      <Dialog open={isUserNotificationDialogOpen} onOpenChange={setIsUserNotificationDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Notification</DialogTitle>
            <DialogDescription>
              Send this notification to {selectedUser?.full_name}
            </DialogDescription>
          </DialogHeader>

          <div className={`p-4 rounded-lg border ${getNotificationColor(userNotificationData.type)}`}>
            <div className="flex items-start gap-3">
              {getNotificationIcon(userNotificationData.type)}
              <div>
                <p className="font-semibold text-slate-900">{userNotificationData.title}</p>
                <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">
                  {userNotificationData.message}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => setIsUserNotificationDialogOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendToUser}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Notification
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
