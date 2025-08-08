import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

interface NavbarProps {
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  actions?: React.ReactNode;
}

export default function Navbar({ title = "SecureGateway", showBackButton, onBackClick, actions }: NavbarProps) {
  const { user, logout, isLoggingOut } = useAuth();

  return (
    <nav className="glass-morphism backdrop-blur-md border-b border-glass-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-4">
            {showBackButton && (
              <Button
                variant="ghost"
                size="sm"
                className="neumorphic rounded-lg p-2 hover-glow"
                onClick={onBackClick}
                data-testid="button-back"
              >
                <i className="fas fa-arrow-left text-neon-cyan"></i>
              </Button>
            )}
            <div className="flex items-center space-x-4">
              <div className="neumorphic rounded-xl p-3">
                <i className="fas fa-shield-alt text-neon-cyan text-xl"></i>
              </div>
              <h1 className="text-xl font-bold glow-text">{title}</h1>
              {user?.role === 'admin' && (
                <span className="text-xs px-2 py-1 bg-neon-purple/20 text-neon-purple rounded-full border border-neon-purple/30">
                  Admin
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {actions}
            
            {user && (
              <>
                <div className="neumorphic-inset rounded-lg px-4 py-2 flex items-center space-x-3">
                  <img
                    src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=00F5FF&color=0A0A0F`}
                    alt="User profile"
                    className="w-8 h-8 rounded-full"
                    data-testid="img-avatar"
                  />
                  <div className="text-sm">
                    <div className="font-medium" data-testid="text-username">{user.name}</div>
                    <div className="text-slate-400 text-xs" data-testid="text-email">{user.email}</div>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="neumorphic rounded-lg p-2 hover-glow text-slate-400 hover:text-neon-coral"
                  onClick={logout}
                  disabled={isLoggingOut}
                  data-testid="button-logout"
                >
                  <i className="fas fa-sign-out-alt"></i>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
