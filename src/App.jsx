import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Packages from "./pages/Packages";
import ImportData from "./pages/ImportData";
import Alerts from "./pages/Alerts";
import { getToken } from "./services/auth";
import FlowNav from "./components/layout/FlowNav"; // ojo con la ruta

function PrivateRoute({ children }) {
  const token = getToken();
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const isAuth = !!getToken();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {isAuth && <FlowNav />}

      <div className="container mx-auto p-6">
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/products" element={<PrivateRoute><Products /></PrivateRoute>} />
          <Route path="/packages" element={<PrivateRoute><Packages /></PrivateRoute>} />
          <Route path="/import" element={<PrivateRoute><ImportData /></PrivateRoute>} />
          <Route path="/alerts" element={<PrivateRoute><Alerts /></PrivateRoute>} />
        </Routes>
      </div>
    </div>
  );
}