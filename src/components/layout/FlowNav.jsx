// src/components/layout/FlowNav.jsx
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "flowbite-react";
import { getToken, logout } from "../../services/auth";     // <- ruta desde /components/layout
import DarkModeToggle from "../ui/DarkModeToggle";          // <- el toggle

export default function FlowNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isAuth = !!getToken();

  const nav = (to, label) => (
    <Link
      to={to}
      className={
        "px-3 py-2 text-sm rounded-lg hover:bg-muted transition " +
        ((pathname === "/" && to === "/") || pathname.startsWith(to)
          ? "font-semibold bg-muted"
          : "text-gray-600")
      }
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-30 border-b bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-black/40">
      <div className="container mx-auto px-4 h-14 flex items-center gap-2">
        <Link to="/" className="text-lg font-semibold">Tracelink</Link>

        <nav className="hidden md:flex items-center gap-1 ml-4">
          {nav("/", "Dashboard")}
          {nav("/products", "Productos")}
          {nav("/packages", "Paquetes")}
          {nav("/import", "Importar")}
          {nav("/alerts", "Alertas")}
        </nav>

        <div className="flex-1" />

        {/* 👉 Aquí va el toggle, justo antes de Login/Salir */}
        <DarkModeToggle />

        {!isAuth ? (
          <Button as={Link} to="/login" size="sm">Login</Button>
        ) : (
          <Button
            size="sm"
            color="light"
            onClick={() => { logout(); navigate("/login"); }}
          >
            Salir
          </Button>
        )}
      </div>
    </header>
  );
}