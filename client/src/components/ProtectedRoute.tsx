import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  excludeAdmin?: boolean;
}

export default function ProtectedRoute({ children, requireAdmin = false, excludeAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        setLocation('/login');
        return;
      }
      
      if (requireAdmin && !isAdmin) {
        setLocation('/login');
        return;
      }
      
      if (excludeAdmin && isAdmin) {
        setLocation('/admin');
        return;
      }
    }
  }, [isLoading, isAuthenticated, isAdmin, requireAdmin, excludeAdmin, setLocation]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Don't render anything if user is not authenticated or not admin (when required) or admin (when excluded)
  // The useEffect will handle the redirect
  if (!isAuthenticated || (requireAdmin && !isAdmin) || (excludeAdmin && isAdmin)) {
    return null;
  }

  return <>{children}</>;
}