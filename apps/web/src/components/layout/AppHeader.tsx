import { Link, NavLink } from "react-router-dom";
import { House, Sprout } from "lucide-react";
import { useAuthStore } from "../../stores/authStore";
import { row } from "../ui/styles";

const navStyle = ({ isActive }: { isActive: boolean }) => ({
  ...row,
  gap: "6px",
  color: "var(--color-on-primary)",
  textDecoration: isActive ? "underline" : "none",
});

export function AppHeader() {
  const { user } = useAuthStore();

  return (
    <header
      style={{ ...row, justifyContent: "space-between", padding: "12px 24px", background: "var(--color-primary)", color: "var(--color-on-primary)" }}
    >
      <nav style={{ ...row, gap: "20px" }}>
        <Link
          to="/homes"
          style={{ ...row, color: "var(--color-on-primary)", textDecoration: "none", fontWeight: "bold", fontSize: "1.15em" }}
        >
          <img src="/logo.svg" alt="" width={28} height={28} />
          Hamadryad
        </Link>
        <NavLink to="/homes" style={navStyle}>
          <House size={18} aria-hidden />
          Homes
        </NavLink>
        <NavLink to="/catalog" style={navStyle}>
          <Sprout size={18} aria-hidden />
          Plant catalog
        </NavLink>
      </nav>
      <span>{user?.displayName}</span>
    </header>
  );
}
