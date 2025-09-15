import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import LoginPage from "@/pages/login";
import LandingPage from "@/pages/landing";
import ContainerTracking from "@/pages/container-tracking";
import ShipmentDetail from "@/pages/shipment-detail";
import AdminPanel from "@/pages/admin";
import DatabaseViewer from "@/pages/database-viewer";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/landing" component={LandingPage} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/database" component={DatabaseViewer} />
      <Route path="/container-tracking" component={ContainerTracking} />
      <Route path="/shipments/:id" component={ShipmentDetail} />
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
