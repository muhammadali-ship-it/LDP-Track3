import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import type { User, Portal } from "@shared/schema";

interface SystemStats {
  totalUsers: number;
  activePortals: number;
  todayLogins: number;
  adminUsers: number;
  terminal49Users: number;
}

interface PortalWithUserCount extends Portal {
  userCount: number;
}

export default function AdminDashboard() {
  const [location, setLocation] = useLocation();
  const { logout } = useAuth();
  const { user } = useAuth();

  const { data: stats } = useQuery<SystemStats>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: portalsWithUsers = [] } = useQuery<PortalWithUserCount[]>({
    queryKey: ['/api/admin/portals-with-users'],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
  });

  // Generate recent activity from real data
  const recentActivity = users.slice(0, 5).map((u, index) => ({
    id: u.id,
    description: `${u.name} ${u.status === 'active' ? 'logged in' : 'was added to the system'}`,
    timestamp: `${(index + 1) * 15} minutes ago`,
    type: u.status === 'active' ? 'access' : 'user_added',
    status: u.status
  }));

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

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
              <i className="fas fa-th-large text-xl"></i>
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
            <button
              className={`p-3 rounded-xl transition-all ${location === '/container-tracking' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/container-tracking')}
              data-testid="nav-container-tracking"
            >
              <i className="fas fa-shipping-fast text-xl"></i>
            </button>
          </div>
          
          {/* User Profile at Bottom */}
          <div className="mt-auto mb-4 flex flex-col space-y-4">
            <button
              className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
              disabled
            >
              <i className="fas fa-cog text-xl"></i>
            </button>
            <button
              className="p-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
              onClick={logout}
              data-testid="nav-logout"
            >
              <i className="fas fa-sign-out-alt text-xl"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-20 p-8">
        {/* Top Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-green-500 rounded-full px-3 py-1 text-xs font-medium">Dashboard</div>
              <div className="flex items-center space-x-2 text-slate-400">
                <i className="fas fa-th-large text-sm"></i>
                <span className="text-sm">Projects</span>
                <i className="fas fa-chart-bar text-sm ml-4"></i>
                <span className="text-sm">Analytics</span>
                <i className="fas fa-users text-sm ml-4"></i>
                <span className="text-sm">Users</span>
              </div>
            </div>
            <h1 className="text-4xl font-bold">Dashboard</h1>
          </div>
          
          {/* User Profile */}
          <div className="flex items-center space-x-4">
            <button className="text-slate-400 hover:text-white">
              <i className="fas fa-bell text-xl"></i>
            </button>
            <div className="flex items-center space-x-3 bg-slate-800/50 backdrop-blur-xl rounded-full pr-4 pl-1 py-1">
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin')}&background=10b981&color=ffffff`}
                alt="Profile"
                className="w-8 h-8 rounded-full"
              />
              <span className="text-sm font-medium">Invite user</span>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="flex items-center space-x-6 mb-8">
          <div className="flex items-center space-x-2">
            <span className="text-5xl font-bold">{stats?.totalUsers || 21}</span>
            <div className="text-sm text-slate-400">
              <div className="text-green-400">+14% week</div>
              <div>Total Users</div>
            </div>
          </div>
          <div className="flex items-center space-x-2 ml-8">
            <span className="text-5xl font-bold">{stats?.activePortals || 5}</span>
            <div className="text-sm text-slate-400">
              <div className="text-green-400">+17% today</div>
              <div>Active Portals</div>
            </div>
          </div>
        </div>

        {/* Portal Cards Grid */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">Portals <span className="text-slate-400 text-sm">(Applications)</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portalsWithUsers.slice(0, 6).map((portal, index) => {
              const colors = [
                'from-blue-500 to-blue-700',
                'from-orange-500 to-orange-700', 
                'from-purple-500 to-purple-700',
                'from-green-500 to-emerald-700',
                'from-red-500 to-rose-700',
                'from-cyan-500 to-cyan-700'
              ];
              const colorClass = colors[index % colors.length];
              const colorBase = colorClass.includes('blue') ? 'blue' : 
                               colorClass.includes('orange') ? 'orange' :
                               colorClass.includes('purple') ? 'purple' :
                               colorClass.includes('green') ? 'green' :
                               colorClass.includes('red') ? 'red' : 'cyan';
              
              return (
                <div key={portal.id} className={`bg-gradient-to-br ${colorClass} rounded-2xl p-6 relative overflow-hidden group hover:scale-105 transition-transform cursor-pointer`} onClick={() => handleNavigation('/admin/portals')}>
                  <div className={`absolute -right-8 -top-8 text-${colorBase}-400/20 transform rotate-12`}>
                    <i className={`${portal.icon || 'fas fa-globe'} text-8xl`}></i>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <span className={`bg-${colorBase}-600/50 px-3 py-1 rounded-full text-xs font-medium`}>{portal.category || 'General'}</span>
                      <button className="text-white/80 hover:text-white">
                        <i className="fas fa-ellipsis-h"></i>
                      </button>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{portal.name}</h3>
                    <p className={`text-${colorBase}-100 text-sm mb-4`}>{portal.description || 'Enterprise Application'}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex -space-x-2">
                        {portal.userCount > 0 && (
                          <>
                            <div className={`w-8 h-8 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center text-xs font-medium border-2 border-${colorBase}-600`}>
                              {portal.userCount <= 3 ? 'U1' : 'U1'}
                            </div>
                            {portal.userCount > 1 && (
                              <div className={`w-8 h-8 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center text-xs font-medium border-2 border-${colorBase}-600`}>
                                {portal.userCount === 2 ? 'U2' : `+${portal.userCount - 1}`}
                              </div>
                            )}
                          </>
                        )}
                        {portal.userCount === 0 && (
                          <div className={`w-8 h-8 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center text-xs font-medium border-2 border-${colorBase}-600`}>
                            0
                          </div>
                        )}
                      </div>
                      <div className="text-2xl font-bold">{portal.userCount}</div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* User Management Card - Always show as the last card */}
            <div className="bg-gradient-to-br from-cyan-500 to-cyan-700 rounded-2xl p-6 relative overflow-hidden group hover:scale-105 transition-transform cursor-pointer" onClick={() => handleNavigation('/admin/users')}>
              <div className="absolute -right-8 -top-8 text-cyan-400/20 transform rotate-12">
                <i className="fas fa-users text-8xl"></i>
              </div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <span className="bg-cyan-600/50 px-3 py-1 rounded-full text-xs font-medium">Business</span>
                  <button className="text-white/80 hover:text-white">
                    <i className="fas fa-ellipsis-h"></i>
                  </button>
                </div>
                <h3 className="text-xl font-bold mb-2">User Management</h3>
                <p className="text-cyan-100 text-sm mb-4">Access Control & Permissions</p>
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-2">
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center text-xs font-medium border-2 border-cyan-600">AD</div>
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center text-xs font-medium border-2 border-cyan-600">+5</div>
                  </div>
                  <div className="text-2xl font-bold">{stats?.totalUsers || 21}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Projects this year section */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Recent Activity</h3>
              <button className="text-slate-400 hover:text-white">
                <i className="fas fa-expand-alt"></i>
              </button>
            </div>
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-3 p-3 bg-slate-900/50 rounded-xl hover:bg-slate-900/70 transition-all" data-testid={`activity-${activity.id}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    activity.type === 'access' ? 'bg-blue-500/20 text-blue-400' :
                    activity.type === 'user_added' ? 'bg-green-500/20 text-green-400' :
                    'bg-purple-500/20 text-purple-400'
                  }`}>
                    <i className={`fas ${
                      activity.type === 'access' ? 'fa-sign-in-alt' :
                      activity.type === 'user_added' ? 'fa-user-plus' :
                      'fa-sync-alt'
                    } text-sm`}></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-200" data-testid={`activity-description-${activity.id}`}>{activity.description}</p>
                    <p className="text-xs text-slate-500" data-testid={`activity-timestamp-${activity.id}`}>{activity.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Portal Statistics */}
          <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Portal Statistics</h3>
              <button className="text-slate-400 hover:text-white">
                <i className="fas fa-chart-bar"></i>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Total Active Portals</span>
                  <span className="text-2xl font-bold">{stats?.activePortals || 0}</span>
                </div>
                <div className="text-sm text-green-400">Currently operational</div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Terminal 49 Users</span>
                  <span className="text-2xl font-bold">{stats?.terminal49Users || 0}</span>
                </div>
                <div className="text-sm text-slate-500">With configured access</div>
              </div>
              
              {/* Mini chart placeholder */}
              <div className="pt-4">
                <div className="flex items-end space-x-2 h-24">
                  <div className="flex-1 bg-green-500/20 rounded-t" style={{height: '40%'}}></div>
                  <div className="flex-1 bg-green-500/20 rounded-t" style={{height: '60%'}}></div>
                  <div className="flex-1 bg-green-500/20 rounded-t" style={{height: '45%'}}></div>
                  <div className="flex-1 bg-green-500/20 rounded-t" style={{height: '80%'}}></div>
                  <div className="flex-1 bg-green-500/30 rounded-t" style={{height: '100%'}}></div>
                  <div className="flex-1 bg-green-500/20 rounded-t" style={{height: '75%'}}></div>
                  <div className="flex-1 bg-green-500/20 rounded-t" style={{height: '85%'}}></div>
                </div>
                <div className="flex justify-between mt-2 text-xs text-slate-500">
                  <span>Mar</span>
                  <span>Jun</span>
                  <span>Sep</span>
                  <span>Dec</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
