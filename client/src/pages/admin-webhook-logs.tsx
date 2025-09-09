import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import type { WebhookEvent } from "@shared/schema";

interface WebhookLogsResponse {
  data: WebhookEvent[];
}

interface WebhookStats {
  stats: {
    total: number;
    processed: number;
    failed: number;
    skipped: number;
  };
  eventTypes: Array<{
    event: string;
    count: number;
  }>;
}

export default function AdminWebhookLogs() {
  const [location, setLocation] = useLocation();
  const { logout } = useAuth();
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterEvent, setFilterEvent] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: logsResponse, isLoading } = useQuery<WebhookLogsResponse>({
    queryKey: ['/api/admin/webhook-logs'],
  });

  const { data: stats } = useQuery<WebhookStats>({
    queryKey: ['/api/admin/webhook-logs/stats'],
  });

  const logs = logsResponse?.data || [];

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'processed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'failed':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'processing':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'skipped':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processed':
        return 'fas fa-check';
      case 'failed':
        return 'fas fa-times';
      case 'processing':
        return 'fas fa-spinner';
      case 'skipped':
        return 'fas fa-forward';
      default:
        return 'fas fa-question';
    }
  };

  const getEventIcon = (event: string) => {
    if (event.includes('container')) return 'fas fa-box';
    if (event.includes('transport')) return 'fas fa-truck';
    if (event.includes('tracking')) return 'fas fa-search';
    if (event.includes('shipment')) return 'fas fa-ship';
    return 'fas fa-bell';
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

  const formatProcessingTime = (timeMs: string | null) => {
    if (!timeMs) return 'Unknown';
    const ms = parseInt(timeMs);
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const formatContainers = (containers: string | null) => {
    if (!containers) return '-';
    const containerList = containers.split(',').filter(c => c.trim());
    if (containerList.length === 0) return '-';
    if (containerList.length === 1) return containerList[0];
    return `${containerList[0]} +${containerList.length - 1} more`;
  };

  // Get unique event types from logs for filter
  const uniqueEvents = Array.from(new Set(logs.map(log => log.event))).sort();

  const filteredLogs = logs.filter(log => {
    if (filterStatus !== 'all' && log.status !== filterStatus) return false;
    if (filterEvent !== 'all' && !log.event.includes(filterEvent)) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        log.event.toLowerCase().includes(search) ||
        log.webhookId.toLowerCase().includes(search) ||
        (log.containersUpdated && log.containersUpdated.toLowerCase().includes(search)) ||
        (log.sourceIp && log.sourceIp.toLowerCase().includes(search)) ||
        (log.error && log.error.toLowerCase().includes(search))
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
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
              Webhook Logs
            </h1>
            <p className="text-gray-400 mt-2">Monitor Terminal49 webhook events and system integrations</p>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total (24h)</p>
                    <p className="text-2xl font-bold">{stats.stats.total}</p>
                  </div>
                  <i className="fas fa-chart-line text-blue-400 text-2xl"></i>
                </div>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Processed</p>
                    <p className="text-2xl font-bold text-green-400">{stats.stats.processed}</p>
                  </div>
                  <i className="fas fa-check text-green-400 text-2xl"></i>
                </div>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Failed</p>
                    <p className="text-2xl font-bold text-red-400">{stats.stats.failed}</p>
                  </div>
                  <i className="fas fa-times text-red-400 text-2xl"></i>
                </div>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Skipped</p>
                    <p className="text-2xl font-bold text-gray-400">{stats.stats.skipped}</p>
                  </div>
                  <i className="fas fa-forward text-gray-400 text-2xl"></i>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4 mb-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <Input
                  placeholder="Search by event, webhook ID, containers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-800/50 border-gray-700 text-white"
                  data-testid="search-webhooks"
                />
              </div>
              <div className="w-48">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    <SelectItem value="all" className="text-white focus:bg-gray-800">All Status</SelectItem>
                    <SelectItem value="processed" className="text-white focus:bg-gray-800">Processed</SelectItem>
                    <SelectItem value="failed" className="text-white focus:bg-gray-800">Failed</SelectItem>
                    <SelectItem value="processing" className="text-white focus:bg-gray-800">Processing</SelectItem>
                    <SelectItem value="skipped" className="text-white focus:bg-gray-800">Skipped</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-48">
                <Select value={filterEvent} onValueChange={setFilterEvent}>
                  <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                    <SelectValue placeholder="Filter by event" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    <SelectItem value="all" className="text-white focus:bg-gray-800">All Events</SelectItem>
                    <SelectItem value="container" className="text-white focus:bg-gray-800">Container Events</SelectItem>
                    <SelectItem value="transport" className="text-white focus:bg-gray-800">Transport Events</SelectItem>
                    <SelectItem value="tracking" className="text-white focus:bg-gray-800">Tracking Events</SelectItem>
                    <SelectItem value="shipment" className="text-white focus:bg-gray-800">Shipment Events</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Webhook Logs Table */}
          <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
            {isLoading ? (
              <div className="text-center py-12">
                <i className="fas fa-spinner fa-spin text-4xl text-blue-400"></i>
                <p className="mt-4 text-gray-400">Loading webhook logs...</p>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="text-center py-12">
                <i className="fas fa-webhook text-6xl text-gray-600 mb-4"></i>
                <p className="text-gray-400">No webhook logs found</p>
                <p className="text-gray-500 text-sm mt-2">
                  {searchTerm || filterStatus !== 'all' || filterEvent !== 'all' ? 'Try adjusting your filters' : 'Webhook activity will appear here when Terminal49 sends events'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-white/5">
                      <TableHead className="text-gray-400">Time</TableHead>
                      <TableHead className="text-gray-400">Event</TableHead>
                      <TableHead className="text-gray-400">Status</TableHead>
                      <TableHead className="text-gray-400">Containers</TableHead>
                      <TableHead className="text-gray-400">Processing Time</TableHead>
                      <TableHead className="text-gray-400">Source</TableHead>
                      <TableHead className="text-gray-400">Signature</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log) => (
                      <TableRow key={log.id} className="border-white/10 hover:bg-white/5">
                        <TableCell className="text-gray-300">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{formatTimestamp(log.processedAt)}</span>
                            <span className="text-xs text-gray-500">
                              {new Date(log.processedAt).toLocaleTimeString()}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600/20 to-cyan-600/20 flex items-center justify-center">
                              <i className={`${getEventIcon(log.event)} text-xs text-blue-400`}></i>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium text-sm">{log.event}</span>
                              <span className="text-xs text-gray-500">{log.webhookId}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusBadgeColor(log.status)}>
                            <i className={`${getStatusIcon(log.status)} mr-1`}></i>
                            {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                          </Badge>
                          {log.error && (
                            <div className="text-xs text-red-400 mt-1 max-w-xs truncate" title={log.error}>
                              {log.error}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-gray-300">
                          <span className="text-sm">{formatContainers(log.containersUpdated)}</span>
                          {log.dataChanges && (
                            <div className="text-xs text-gray-500 mt-1">
                              {log.dataChanges.split(';').length} changes
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-gray-400 font-mono text-sm">
                          {formatProcessingTime(log.processingTimeMs)}
                        </TableCell>
                        <TableCell className="text-gray-400">
                          <div className="flex flex-col text-xs">
                            <span className="font-mono">{log.sourceIp || 'Unknown'}</span>
                            {log.userAgent && (
                              <span className="text-gray-500 truncate max-w-32" title={log.userAgent}>
                                {log.userAgent.split('/')[0]}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            {log.signatureVerified ? (
                              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                                <i className="fas fa-shield-alt mr-1"></i>
                                Verified
                              </Badge>
                            ) : (
                              <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                                <i className="fas fa-exclamation-triangle mr-1"></i>
                                Unverified
                              </Badge>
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

          {/* Event Types Summary */}
          {stats && stats.eventTypes.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-4">Recent Event Types (24h)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.eventTypes.map((eventType) => (
                  <div key={eventType.event} className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-600/20 to-blue-600/20 flex items-center justify-center">
                          <i className={`${getEventIcon(eventType.event)} text-cyan-400`}></i>
                        </div>
                        <div>
                          <p className="font-medium text-sm">{eventType.event}</p>
                          <p className="text-xs text-gray-500">{eventType.count} events</p>
                        </div>
                      </div>
                      <span className="text-lg font-bold text-cyan-400">{eventType.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}