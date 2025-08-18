import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/navbar";
import type { Portal } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: portals = [], isLoading } = useQuery<Portal[]>({
    queryKey: ['/api/user/portals'],
    enabled: !!user,
  });

  const handleOpenPortal = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="neumorphic rounded-xl p-8">
          <i className="fas fa-spinner animate-spin text-neon-cyan text-2xl"></i>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8 animate-slideUp">
          <h2 className="text-3xl font-bold mb-2">
            Welcome back, <span className="text-neon-cyan" data-testid="text-welcome-name">{user?.name?.split(' ')[0]}</span>!
          </h2>
          <p className="text-slate-400">Access your authorized applications below.</p>
        </div>

        {/* Portal Access Grid */}
        {portals.length === 0 ? (
          <div className="neumorphic rounded-2xl p-12 text-center animate-slideUp">
            <div className="neumorphic-inset rounded-full p-8 w-20 h-20 mx-auto mb-6 flex items-center justify-center">
              <i className="fas fa-inbox text-3xl text-slate-500"></i>
            </div>
            <h3 className="text-2xl font-semibold mb-3 text-slate-300">No Portals Available</h3>
            <p className="text-slate-400 text-lg max-w-md mx-auto">You don't have access to any portals yet. Contact your administrator for access to enterprise applications.</p>
          </div>
        ) : (
          <>
            {/* Portal Stats */}
            <div className="neumorphic rounded-xl p-6 mb-8 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-300">Available Applications</h3>
                  <p className="text-sm text-slate-400">Access your authorized enterprise portals</p>
                </div>
                <div className="neumorphic-inset rounded-lg px-4 py-2">
                  <span className="text-neon-cyan font-semibold text-xl" data-testid="text-portal-count">{portals.length}</span>
                  <span className="text-slate-400 text-sm ml-1">portals</span>
                </div>
              </div>
            </div>

            {/* Portal Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {portals.map((portal, index) => (
                <div 
                  key={portal.id} 
                  className="neumorphic rounded-2xl p-8 hover-glow transition-all duration-300 transform hover:-translate-y-2 animate-slideUp group" 
                  style={{ animationDelay: `${index * 100}ms` }}
                  data-testid={`card-portal-${portal.id}`}
                >
                  <div className="flex items-start justify-between mb-6">
                    <div className="neumorphic-inset rounded-xl p-4 group-hover:shadow-neon-cyan/20 transition-all">
                      <i className={`${portal.icon} text-neon-cyan text-2xl group-hover:scale-110 transition-transform`}></i>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-xs px-3 py-1 bg-green-500/20 text-green-400 rounded-full border border-green-500/30" data-testid={`status-portal-${portal.id}`}>
                        {portal.status.toUpperCase()}
                      </span>
                      <span className="text-xs text-slate-500 mt-1">Ready</span>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <h3 className="text-xl font-bold mb-3 text-white group-hover:text-neon-cyan transition-colors" data-testid={`text-portal-name-${portal.id}`}>
                      {portal.name}
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed" data-testid={`text-portal-description-${portal.id}`}>
                      {portal.description}
                    </p>
                  </div>
                  
                  <Button
                    className="neon-border rounded-xl px-6 py-3 text-sm font-semibold bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-all w-full group-hover:shadow-lg"
                    onClick={() => handleOpenPortal(portal.url)}
                    data-testid={`button-access-portal-${portal.id}`}
                  >
                    <i className="fas fa-external-link-alt mr-2"></i>
                    Launch Application
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Quick Stats */}
        {portals.length > 0 && (
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            <div className="neumorphic-inset rounded-xl p-6 text-center">
              <div className="text-2xl font-bold text-neon-cyan mb-1" data-testid="text-accessible-portals">{portals.length}</div>
              <div className="text-sm text-slate-400">Accessible Portals</div>
            </div>
            <div className="neumorphic-inset rounded-xl p-6 text-center">
              <div className="text-2xl font-bold text-neon-mint mb-1" data-testid="text-last-login">Today</div>
              <div className="text-sm text-slate-400">Last Login</div>
            </div>
            <div className="neumorphic-inset rounded-xl p-6 text-center">
              <div className="text-2xl font-bold text-neon-purple mb-1 capitalize" data-testid="text-user-role">{user?.role}</div>
              <div className="text-sm text-slate-400">Account Role</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
