import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/navbar";
import type { User, Portal } from "@shared/schema";

interface SystemStats {
  totalUsers: number;
  activePortals: number;
  todayLogins: number;
  adminUsers: number;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();

  const { data: stats } = useQuery<SystemStats>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: recentActivity = [] } = useQuery<any[]>({
    queryKey: ['/api/admin/activity'],
    queryFn: () => Promise.resolve([
      {
        id: '1',
        description: 'John Doe accessed Analytics Dashboard',
        timestamp: '2 minutes ago',
        type: 'access',
        status: 'Success'
      },
      {
        id: '2',
        description: 'New user Emily Chen added to system',
        timestamp: '15 minutes ago',
        type: 'user_added',
        status: 'User Added'
      },
      {
        id: '3',
        description: 'Portal "Data Warehouse" updated',
        timestamp: '1 hour ago',
        type: 'portal_update',
        status: 'Portal Update'
      }
    ])
  });

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  return (
    <div className="relative z-10">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Admin Welcome Section */}
        <div className="mb-8 animate-slideUp">
          <h2 className="text-3xl font-bold mb-2">Admin Dashboard</h2>
          <p className="text-slate-400">Manage users, portals, and system access controls.</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Button
            className="neumorphic rounded-xl p-4 hover-glow text-center transition-all flex flex-col items-center space-y-2 h-auto"
            onClick={() => handleNavigation('/admin/users')}
            data-testid="button-manage-users"
          >
            <i className="fas fa-users text-2xl text-neon-cyan"></i>
            <span className="font-medium">Manage Users</span>
          </Button>
          <Button
            className="neumorphic rounded-xl p-4 hover-glow text-center transition-all flex flex-col items-center space-y-2 h-auto"
            onClick={() => handleNavigation('/admin/portals')}
            data-testid="button-manage-portals"
          >
            <i className="fas fa-th-large text-2xl text-neon-mint"></i>
            <span className="font-medium">Manage Portals</span>
          </Button>
          <Button
            className="neumorphic rounded-xl p-4 hover-glow text-center transition-all flex flex-col items-center space-y-2 h-auto"
            disabled
            data-testid="button-access-logs"
          >
            <i className="fas fa-chart-bar text-2xl text-neon-coral"></i>
            <span className="font-medium">Access Logs</span>
          </Button>
          <Button
            className="neumorphic rounded-xl p-4 hover-glow text-center transition-all flex flex-col items-center space-y-2 h-auto"
            disabled
            data-testid="button-system-settings"
          >
            <i className="fas fa-cog text-2xl text-neon-purple"></i>
            <span className="font-medium">Settings</span>
          </Button>
        </div>

        {/* System Overview */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="neumorphic-inset rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-neon-cyan mb-1" data-testid="text-total-users">
              {stats?.totalUsers || 0}
            </div>
            <div className="text-sm text-slate-400">Total Users</div>
          </div>
          <div className="neumorphic-inset rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-neon-mint mb-1" data-testid="text-active-portals">
              {stats?.activePortals || 0}
            </div>
            <div className="text-sm text-slate-400">Active Portals</div>
          </div>
          <div className="neumorphic-inset rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-neon-coral mb-1" data-testid="text-today-logins">
              {stats?.todayLogins || 0}
            </div>
            <div className="text-sm text-slate-400">Today's Logins</div>
          </div>
          <div className="neumorphic-inset rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-neon-purple mb-1" data-testid="text-admin-users">
              {stats?.adminUsers || 0}
            </div>
            <div className="text-sm text-slate-400">Admin Users</div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="neumorphic rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 flex items-center">
            <i className="fas fa-clock mr-2 text-neon-cyan"></i>
            Recent Activity
          </h3>
          {recentActivity.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-inbox text-2xl text-slate-500 mb-2"></i>
              <p className="text-slate-400">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-3 neumorphic-inset rounded-lg" data-testid={`activity-${activity.id}`}>
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${
                      activity.type === 'access' ? 'bg-green-400' :
                      activity.type === 'user_added' ? 'bg-blue-400' :
                      'bg-purple-400'
                    }`}></div>
                    <div>
                      <div className="text-sm font-medium" data-testid={`activity-description-${activity.id}`}>
                        {activity.description}
                      </div>
                      <div className="text-xs text-slate-400" data-testid={`activity-timestamp-${activity.id}`}>
                        {activity.timestamp}
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    activity.type === 'access' ? 'bg-green-500/20 text-green-400' :
                    activity.type === 'user_added' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-purple-500/20 text-purple-400'
                  }`} data-testid={`activity-status-${activity.id}`}>
                    {activity.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
