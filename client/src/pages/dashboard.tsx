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

        {/* Available Portals */}
        {portals.length === 0 ? (
          <div className="neumorphic rounded-xl p-12 text-center">
            <i className="fas fa-inbox text-4xl text-slate-500 mb-4"></i>
            <h3 className="text-xl font-semibold mb-2 text-slate-400">No Portals Available</h3>
            <p className="text-slate-500">You don't have access to any portals yet. Contact your administrator for access.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portals.map((portal) => (
              <div key={portal.id} className="neumorphic rounded-xl p-6 hover-glow transition-all duration-300" data-testid={`card-portal-${portal.id}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="neumorphic-inset rounded-lg p-3">
                    <i className={`${portal.icon} text-neon-cyan text-xl`}></i>
                  </div>
                  <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full" data-testid={`status-portal-${portal.id}`}>
                    {portal.status}
                  </span>
                </div>
                <h3 className="text-lg font-semibold mb-2" data-testid={`text-portal-name-${portal.id}`}>{portal.name}</h3>
                <p className="text-slate-400 text-sm mb-4" data-testid={`text-portal-description-${portal.id}`}>{portal.description}</p>
                <Button
                  className="neon-border rounded-lg px-4 py-2 text-sm font-medium bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-all w-full"
                  onClick={() => handleOpenPortal(portal.url)}
                  data-testid={`button-access-portal-${portal.id}`}
                >
                  <i className="fas fa-external-link-alt mr-2"></i>
                  Access Portal
                </Button>
              </div>
            ))}
          </div>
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
