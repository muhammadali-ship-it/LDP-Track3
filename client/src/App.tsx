import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import LandingPage from "@/pages/landing";
import LoginPage from "@/pages/login";
import ContainerTracking from "@/pages/container-tracking";
import ShipmentDetail from "@/pages/shipment-detail";
import AdminPanel from "@/pages/admin";
import DatabaseViewer from "@/pages/database-viewer";
import NotFound from "@/pages/not-found";
import ProtectedRoute from "@/components/ProtectedRoute";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/admin">
        {() => (
          <ProtectedRoute requireAdmin={true}>
            <AdminPanel />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/database">
        {() => (
          <ProtectedRoute requireAdmin={true}>
            <DatabaseViewer />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/container-tracking">
        {() => (
          <ProtectedRoute excludeAdmin={true}>
            <ContainerTracking />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/shipments/:id">
        {(params) => (
          <ProtectedRoute excludeAdmin={true}>
            <ShipmentDetail />
          </ProtectedRoute>
        )}
      </Route>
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
