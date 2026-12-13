import { Link, NavLink } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";
import { row } from "../ui/styles";

const navStyle = ({ isActive }: { isActive: boolean }) => ({
  color: "#fff",
  textDecoration: isActive ? "underline" : "none",
});

export function AppHeader() {
  const { user } = useAuthStore();

  return (
    <header
      style={{ ...row, justifyContent: "space-between", padding: "12px 24px", background: "#2f6b3a", color: "#fff" }}
    >
      <nav style={{ ...row, gap: "20px" }}>
        <Link to="/homes" style={{ color: "#fff", textDecoration: "none", fontWeight: "bold" }}>
          Hamadryad
        </Link>
        <NavLink to="/homes" style={navStyle}>
          Homes
        </NavLink>
        <NavLink to="/catalog" style={navStyle}>
          Plant catalog
        </NavLink>
      </nav>
      <span>{user?.displayName}</span>
    </header>
  );
}
