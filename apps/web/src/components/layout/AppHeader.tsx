import { Link, NavLink } from "react-router-dom";
import { ChartNoAxesColumn, ChevronDown, CircleUserRound, House, LogOut, Sprout } from "lucide-react";
import { useAuthStore } from "../../stores/authStore";
import { useSignOut } from "../../lib/useSignOut";
import { ActionMenu } from "../ui/ActionMenu";
import "./appHeader.css";

export function AppHeader() {
  const { user } = useAuthStore();
  const signOut = useSignOut();

  return (
    <header className="app-header">
      <Link to="/homes" className="app-header__brand" aria-label="Hamadryad home">
        <img src="/logo.svg" alt="" width={30} height={30} />
        <span className="app-header__wordmark">Hamadryad</span>
      </Link>
      <nav className="app-header__nav" aria-label="Main">
        <NavLink to="/homes" className="app-header__link">
          <House size={18} aria-hidden />
          <span className="app-header__link-text">Homes</span>
        </NavLink>
        <NavLink to="/catalog" className="app-header__link">
          <Sprout size={18} aria-hidden />
          <span className="app-header__link-text">Plant catalog</span>
        </NavLink>
        <NavLink to="/reports" className="app-header__link">
          <ChartNoAxesColumn size={18} aria-hidden />
          <span className="app-header__link-text">Reports</span>
        </NavLink>
      </nav>
      {user && (
        <ActionMenu
          label={`Account menu for ${user.displayName}`}
          triggerStyle={{ color: "var(--color-on-primary)", padding: "4px 6px" }}
          trigger={
            <>
              <CircleUserRound size={20} aria-hidden />
              <span className="app-header__user-name">{user.displayName}</span>
              <ChevronDown size={16} aria-hidden />
            </>
          }
          items={[{ label: "Sign out", icon: LogOut, onSelect: signOut }]}
        />
      )}
    </header>
  );
}
