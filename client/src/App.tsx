import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import LandingPage from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminUsers from "@/pages/admin-users";
import AdminPortals from "@/pages/admin-portals";
import AdminActivityLogs from "@/pages/admin-activity";
import AdminWebhookLogs from "@/pages/admin-webhook-logs";
import UserPermissionsEnhanced from "@/pages/user-permissions-enhanced";
import NotFound from "@/pages/not-found";
import ParticleBackground from "@/components/effects/particle-background";
import SecureViewer from "@/pages/secure-viewer";
import ContainerTracking from "@/pages/container-tracking";
import ShipmentDetail from "@/pages/shipment-detail";

function Router() {
  const { user, isLoading } = useAuth();



  return (
    <Switch>
      <Route path="/" component={user ? (user.role === 'admin' ? AdminDashboard : Dashboard) : LandingPage} />
      <Route path="/dashboard" component={user ? Dashboard : LandingPage} />
      <Route path="/container-tracking" component={ContainerTracking} />
      <Route path="/shipment/:id" component={ShipmentDetail} />
      <Route path="/admin" component={user?.role === 'admin' ? AdminDashboard : LandingPage} />
      <Route path="/admin/users" component={user?.role === 'admin' ? AdminUsers : LandingPage} />
      <Route path="/admin/users/:id/permissions" component={user?.role === 'admin' ? UserPermissionsEnhanced : LandingPage} />
      <Route path="/admin/portals" component={user?.role === 'admin' ? AdminPortals : LandingPage} />
      <Route path="/admin/activity" component={user?.role === 'admin' ? AdminActivityLogs : LandingPage} />
      <Route path="/admin/webhook-logs" component={user?.role === 'admin' ? AdminWebhookLogs : LandingPage} />
      <Route path="/secure-viewer/terminal49" component={user ? SecureViewer : LandingPage} />
      <Route path="/secure-viewer/portal/:portalId" component={user ? SecureViewer : LandingPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="relative">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
