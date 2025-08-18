import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import LandingPage from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import UserManagement from "@/pages/user-management";
import PortalManagement from "@/pages/portal-management";
import NotFound from "@/pages/not-found";
import ParticleBackground from "@/components/effects/particle-background";

function Router() {
  const { user, isLoading } = useAuth();

  // Remove loading state to see if it's causing the issue
  console.log('Router - user:', user, 'isLoading:', isLoading);

  return (
    <Switch>
      <Route path="/" component={user ? (user.role === 'admin' ? AdminDashboard : Dashboard) : LandingPage} />
      <Route path="/dashboard" component={user ? Dashboard : LandingPage} />
      <Route path="/admin" component={user?.role === 'admin' ? AdminDashboard : LandingPage} />
      <Route path="/admin/users" component={user?.role === 'admin' ? UserManagement : LandingPage} />
      <Route path="/admin/portals" component={user?.role === 'admin' ? PortalManagement : LandingPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="relative">
          <ParticleBackground />
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
