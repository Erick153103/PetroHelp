import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { RolBadge } from "./Badges";
import logo from "../assets/petrohelp_logo.png";

const navItemBase =
  "flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium transition-colors";

function NavItem({ to, children, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `${navItemBase} ${
          isActive
            ? "bg-ph-red text-white"
            : "text-white/70 hover:bg-white/10 hover:text-white"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.rol === "admin_global" || user?.rol === "admin_departamento";

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen flex bg-surface-alt">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-surface-sidebar flex flex-col">
        <div className="px-5 py-6 border-b border-white/10 flex items-center gap-3">
          <img src={logo} alt="PetroHelp" className="w-10 h-10 rounded-full shrink-0" />
          <div>
            <span className="font-display text-xl font-semibold tracking-wide text-white block leading-none">
              PetroHelp
            </span>
            <p className="text-xs text-white/50 mt-1 font-mono">
              Gestión de incidencias
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavItem to="/" end>
            Tickets
          </NavItem>
          <NavItem to="/tickets/nuevo">Nuevo ticket</NavItem>
          {isAdmin && <NavItem to="/dashboard">Dashboard</NavItem>}
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <div className="mb-3">
            <p className="text-sm font-medium text-white truncate">
              {user?.first_name || user?.username}
            </p>
            <div className="mt-1.5">
              <RolBadge rol={user?.rol} />
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-left text-xs font-medium text-white/50 hover:text-ph-red transition-colors font-mono uppercase tracking-wide"
          >
            Cerrar sesión →
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
