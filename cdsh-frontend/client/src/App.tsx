import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import StudentLayout from "./components/StudentLayout";
import Home from "./pages/Home";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminOpportunities from "./pages/admin/AdminOpportunities";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminApplications from "./pages/admin/AdminApplications";
import AdminAchievements from "./pages/admin/AdminAchievements";
import AdminNotifications from "./pages/admin/AdminNotifications";
// import StudentLogin from "./pages/student/StudentLogin";
// import StudentSignup from "./pages/student/StudentSignup";
import StudentAuth from "./pages/student/Studentauth";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";
import StudentOpportunities from "./pages/student/StudentOpportunities";
import StudentEvents from "./pages/student/StudentEvents";
import StudentAchievements from "./pages/student/StudentAchievements";
import StudentNotifications from "./pages/student/StudentNotifications";
import Opportunities from "./pages/Opportunities";
import Events from "./pages/Events";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/admin/login"} component={AdminLogin} />
      <Route path={"/student/login"} component={StudentAuth} />
      {/* <Route path={"/student/signup"} component={StudentSignup} /> */}
      <Route path={"/opportunities"} component={Opportunities} />
      <Route path={"/events"} component={Events} />
      
      {/* Student Routes */}
      <Route path={"/student/dashboard"}>
        {() => (
          <ProtectedRoute requiredRole="student">
            <StudentDashboard />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/student/profile"}>
        {() => (
          <ProtectedRoute requiredRole="student">
            <StudentProfile />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/student/opportunities"}>
        {() => (
          <ProtectedRoute requiredRole="student">
            <StudentOpportunities />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/student/events"}>
        {() => (
          <ProtectedRoute requiredRole="student">
            <StudentEvents />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/student/achievements"}>
        {() => (
          <ProtectedRoute requiredRole="student">
            <StudentAchievements />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/student/notifications"}>
        {() => (
          <ProtectedRoute requiredRole="student">
            <StudentNotifications />
          </ProtectedRoute>
        )}
      </Route>
      
      {/* Admin Routes */}
      <Route path={"/admin/dashboard"}>
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/users"}>
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <AdminUsers />
            </AdminLayout>
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/opportunities"}>
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <AdminOpportunities />
            </AdminLayout>
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/events"}>
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <AdminEvents />
            </AdminLayout>
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/applications"}>
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <AdminApplications />
            </AdminLayout>
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/achievements"}>
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <AdminAchievements />
            </AdminLayout>
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/notifications"}>
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminLayout>
              <AdminNotifications />
            </AdminLayout>
          </ProtectedRoute>
        )}
      </Route>
      
      {/* Fallback Routes */}
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
