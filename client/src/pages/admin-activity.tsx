import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import type { ActivityLog } from "@shared/schema";

export default function AdminActivityLogs() {
  const [location, setLocation] = useLocation();
  const { logout } = useAuth();
  const { user } = useAuth();
  const [filterAction, setFilterAction] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: logs = [], isLoading } = useQuery<ActivityLog[]>({
    queryKey: ['/api/admin/activity-logs'],
  });

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case 'login':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'logout':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      case 'portal_access':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'user_created':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'settings_changed':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'login':
        return 'fas fa-sign-in-alt';
      case 'logout':
        return 'fas fa-sign-out-alt';
      case 'portal_access':
        return 'fas fa-globe';
      case 'user_created':
        return 'fas fa-user-plus';
      case 'settings_changed':
        return 'fas fa-cog';
      default:
        return 'fas fa-info-circle';
    }
  };

  const formatTimestamp = (timestamp: string | Date) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatIpAddress = (ip: string | null) => {
    if (!ip || ip === 'Unknown') return 'Unknown';
    // Check if it's IPv6
    if (ip.includes('::ffff:')) {
      return ip.replace('::ffff:', '');
    }
    return ip;
  };

  const filteredLogs = logs.filter(log => {
    if (filterAction !== 'all' && log.action !== filterAction) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        log.userName.toLowerCase().includes(search) ||
        log.action.toLowerCase().includes(search) ||
        (log.portalName && log.portalName.toLowerCase().includes(search)) ||
        (log.ipAddress && log.ipAddress.toLowerCase().includes(search))
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Sidebar Navigation */}
      <div className="fixed left-0 top-0 h-full w-20 bg-slate-900/80 backdrop-blur-xl border-r border-slate-700/50 z-50">
        <div className="flex flex-col items-center py-6 space-y-8">
          {/* Logo */}
          <div className="bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl p-3 shadow-lg shadow-green-500/20">
            <i className="fas fa-compass text-white text-xl"></i>
          </div>
          
          {/* Navigation Icons */}
          <div className="flex flex-col space-y-4">
            <button
              className={`p-3 rounded-xl transition-all ${location === '/admin' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin')}
              data-testid="nav-dashboard"
            >
              <i className="fas fa-home text-xl"></i>
            </button>
            <button
              className={`p-3 rounded-xl transition-all ${location === '/admin/users' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin/users')}
              data-testid="nav-users"
            >
              <i className="fas fa-users text-xl"></i>
            </button>
            <button
              className={`p-3 rounded-xl transition-all ${location === '/admin/portals' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin/portals')}
              data-testid="nav-portals"
            >
              <i className="fas fa-globe text-xl"></i>
            </button>
            <button
              className={`p-3 rounded-xl transition-all ${location === '/admin/activity' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin/activity')}
              data-testid="nav-activity"
            >
              <i className="fas fa-history text-xl"></i>
            </button>
            <button
              className={`p-3 rounded-xl transition-all ${location === '/admin/webhook-logs' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin/webhook-logs')}
              data-testid="nav-webhook-logs"
            >
              <i className="fas fa-webhook text-xl"></i>
            </button>
          </div>
          
          {/* Bottom Icons */}
          <div className="mt-auto flex flex-col space-y-4 pb-6">
            <button
              className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
              onClick={() => logout()}
              data-testid="nav-logout"
            >
              <i className="fas fa-sign-out-alt text-xl"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-20 p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Activity Logs
            </h1>
            <p className="text-gray-400 mt-2">Monitor user logins, portal access, and system activities</p>
          </div>

          {/* Filters */}
          <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4 mb-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <Input
                  placeholder="Search by user, action, or IP..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-800/50 border-gray-700 text-white"
                  data-testid="search-activity"
                />
              </div>
              <div className="w-48">
                <Select value={filterAction} onValueChange={setFilterAction}>
                  <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                    <SelectValue placeholder="Filter by action" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    <SelectItem value="all" className="text-white focus:bg-gray-800">All Actions</SelectItem>
                    <SelectItem value="login" className="text-white focus:bg-gray-800">Logins</SelectItem>
                    <SelectItem value="logout" className="text-white focus:bg-gray-800">Logouts</SelectItem>
                    <SelectItem value="portal_access" className="text-white focus:bg-gray-800">Portal Access</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Activity Table */}
          <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
            {isLoading ? (
              <div className="text-center py-12">
                <i className="fas fa-spinner fa-spin text-4xl text-purple-400"></i>
                <p className="mt-4 text-gray-400">Loading activity logs...</p>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="text-center py-12">
                <i className="fas fa-history text-6xl text-gray-600 mb-4"></i>
                <p className="text-gray-400">No activity logs found</p>
                <p className="text-gray-500 text-sm mt-2">
                  {searchTerm || filterAction !== 'all' ? 'Try adjusting your filters' : 'Activity will appear here as users interact with the system'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-white/5">
                      <TableHead className="text-gray-400">Time</TableHead>
                      <TableHead className="text-gray-400">User</TableHead>
                      <TableHead className="text-gray-400">Action</TableHead>
                      <TableHead className="text-gray-400">Portal</TableHead>
                      <TableHead className="text-gray-400">IP Address</TableHead>
                      <TableHead className="text-gray-400">User Agent</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log) => (
                      <TableRow key={log.id} className="border-white/10 hover:bg-white/5">
                        <TableCell className="text-gray-300">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{formatTimestamp(log.timestamp)}</span>
                            <span className="text-xs text-gray-500">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center">
                              <i className="fas fa-user text-xs text-purple-400"></i>
                            </div>
                            <span className="font-medium">{log.userName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getActionBadgeColor(log.action)}>
                            <i className={`${getActionIcon(log.action)} mr-1`}></i>
                            {log.action.replace('_', ' ').charAt(0).toUpperCase() + log.action.slice(1).replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-300">
                          {log.portalName ? (
                            <div className="flex items-center space-x-2">
                              <i className="fas fa-globe text-blue-400"></i>
                              <span>{log.portalName}</span>
                            </div>
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-gray-400 font-mono text-sm">
                          {formatIpAddress(log.ipAddress)}
                        </TableCell>
                        <TableCell className="text-gray-400">
                          <div className="max-w-xs truncate" title={log.userAgent || 'Unknown'}>
                            {log.userAgent ? (
                              <span className="text-xs">
                                {log.userAgent.includes('Chrome') && <i className="fab fa-chrome mr-1"></i>}
                                {log.userAgent.includes('Firefox') && <i className="fab fa-firefox mr-1"></i>}
                                {log.userAgent.includes('Safari') && !log.userAgent.includes('Chrome') && <i className="fab fa-safari mr-1"></i>}
                                {log.userAgent.includes('Edge') && <i className="fab fa-edge mr-1"></i>}
                                {log.userAgent.split('(')[0].trim()}
                              </span>
                            ) : (
                              <span className="text-gray-500">Unknown</span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          {/* Summary Stats */}
          {!isLoading && filteredLogs.length > 0 && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Activities</p>
                    <p className="text-2xl font-bold">{filteredLogs.length}</p>
                  </div>
                  <i className="fas fa-chart-line text-purple-400 text-2xl"></i>
                </div>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Logins Today</p>
                    <p className="text-2xl font-bold">
                      {filteredLogs.filter(l => l.action === 'login' && 
                        new Date(l.timestamp).toDateString() === new Date().toDateString()).length}
                    </p>
                  </div>
                  <i className="fas fa-sign-in-alt text-green-400 text-2xl"></i>
                </div>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Portal Access</p>
                    <p className="text-2xl font-bold">
                      {filteredLogs.filter(l => l.action === 'portal_access').length}
                    </p>
                  </div>
                  <i className="fas fa-globe text-blue-400 text-2xl"></i>
                </div>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Unique Users</p>
                    <p className="text-2xl font-bold">
                      {new Set(filteredLogs.map(l => l.userId)).size}
                    </p>
                  </div>
                  <i className="fas fa-users text-orange-400 text-2xl"></i>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}