import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import Landing from "@/pages/Landing";
import WebinarLanding from "@/pages/WebinarLanding";
import Incentives from "@/pages/Incentives";
import Mortgage from "@/pages/Mortgage";
import Pricing from "@/pages/Pricing";
import Blog from "@/pages/Blog";
import Properties from "@/pages/Properties";
import ClientLogin from "@/pages/ClientLogin";
import ClientDashboard from "@/pages/ClientDashboard";
import Dashboard from "@/pages/Dashboard";
import LeadsDetail from "@/pages/LeadsDetail";
import GuideDownloadsDetail from "@/pages/GuideDownloadsDetail";
import WebinarSignupsDetail from "@/pages/WebinarSignupsDetail";
import NewsletterSubscriptionsDetail from "@/pages/NewsletterSubscriptionsDetail";
import AppointmentsDetail from "@/pages/AppointmentsDetail";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}

function Router() {
  const [location] = useLocation();
  const isDashboardDetailPage = location.startsWith('/dashboard/');
  const isClientPage = location.startsWith('/client/');
  
  return (
    <div className="min-h-screen bg-white">
      <ScrollToTop />
      {!isDashboardDetailPage && !isClientPage && <Navigation />}
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/landing" component={Landing} />
        <Route path="/webinar" component={WebinarLanding} />
        <Route path="/incentives" component={Incentives} />
        <Route path="/mortgage" component={Mortgage} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/blog" component={Blog} />
        <Route path="/properties" component={Properties} />
        <Route path="/client/login" component={ClientLogin} />
        <Route path="/client/dashboard" component={ClientDashboard} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/dashboard/leads" component={LeadsDetail} />
        <Route path="/dashboard/guide-downloads" component={GuideDownloadsDetail} />
        <Route path="/dashboard/webinar-signups" component={WebinarSignupsDetail} />
        <Route path="/dashboard/newsletter-subscriptions" component={NewsletterSubscriptionsDetail} />
        <Route path="/dashboard/appointments" component={AppointmentsDetail} />
        <Route>
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">404 - Page Not Found</h1>
              <p className="text-gray-600">The page you're looking for doesn't exist.</p>
            </div>
          </div>
        </Route>
      </Switch>
      {!isDashboardDetailPage && !isClientPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
