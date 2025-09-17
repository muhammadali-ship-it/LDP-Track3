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
    <nav className="bg-white/80 backdrop-blur-xl border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-4">
            {showBackButton && (
              <Button
                variant="ghost"
                size="sm"
                className="bg-gray-100 hover:bg-gray-200 rounded-lg p-2 text-blue-600 transition-all"
                onClick={onBackClick}
                data-testid="button-back"
              >
                <i className="fas fa-arrow-left"></i>
              </Button>
            )}
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl p-3 shadow-lg">
                <i className="fas fa-compass text-white text-xl"></i>
              </div>
              <h1 className="text-xl font-bold text-gray-900">{title === "SecureGateway" ? "Terminal49 Replica" : title}</h1>
              {user?.role === 'admin' && (
                <span className="text-xs px-3 py-1 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 rounded-full border border-emerald-200">
                  Fleet Admin
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {actions}
            
            {user && (
              <>
                <div className="bg-gray-50 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center space-x-3 border border-gray-200">
                  <img
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || user.email || 'User')}&background=0ea5e9&color=ffffff`}
                    alt="User profile"
                    className="w-8 h-8 rounded-full ring-2 ring-cyan-400/50"
                    data-testid="img-avatar"
                  />
                  <div className="text-sm">
                    <div className="font-medium text-gray-900" data-testid="text-username">{user.name}</div>
                    <div className="text-gray-500 text-xs" data-testid="text-email">{user.email}</div>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="bg-red-50 hover:bg-red-100 rounded-lg p-2 text-red-600 hover:text-red-700 transition-all border border-red-200"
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
