import { useContext } from "react";
import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"; 
import { AuthProvider, AuthContext } from "./context/AuthContext"; 
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import DashboardAdmin from "./pages/DashboardAdmin";
import DashboardUser from "./pages/DashboardUser";
import DashboardOwner from "./pages/DashboardOwner";
import StoreList from "./pages/StoreList";
import StoreDetails from "./pages/StoreDetails";
import AddUser from "./pages/AddUser.jsx";
import AddStore from "./pages/AddStore.jsx";
import ProtectedRoute from './components/ProtectedRoute.jsx';
/*
function ProtectedRoute({ children, roles }) {
  const { user } = useContext(AuthContext);

  console.log("🔑 PrivateRoute - Current user:", user);
  console.log("🔑 PrivateRoute - Allowed roles:", roles);

  if (!user) {
    console.log("⛔ Redirecting: user not logged in");
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.map(r => r.toUpperCase()).includes(user.role?.toUpperCase())) {
    console.log(`⛔ Redirecting: role "${user.role}" not allowed`);
    return <Navigate to="/" replace />;
  }

  console.log("✅ Access granted");
  return children;
}
*/
export default function App() {
  return (
    <div>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Default landing page → Login */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Admin */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <DashboardAdmin />
                </ProtectedRoute>
              }
            />
            <Route path="/adduser" element={<ProtectedRoute roles={["ADMIN"]}><AddUser /></ProtectedRoute>} />
            <Route path="/addstore" element={<ProtectedRoute roles={["ADMIN"]}><AddStore /></ProtectedRoute>} />

            {/* Normal User */}
            <Route
              path="/user"
              element={
                <ProtectedRoute roles={["USER"]}>
                  <DashboardUser />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stores"
              element={
                <ProtectedRoute roles={["USER", "ADMIN"]}>
                  <StoreList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stores/:id"
              element={
                <ProtectedRoute roles={["USER", "ADMIN"]}>
                  <StoreDetails />
                </ProtectedRoute>
              }
            />

            {/* Store Owner */}
            <Route
              path="/owner"
              element={
                <ProtectedRoute roles={["OWNER"]}>
                  <DashboardOwner />
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}
