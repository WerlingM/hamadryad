import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "./AppHeader";
import { row } from "../ui/styles";

interface PageLayoutProps {
  title: string;
  actions?: ReactNode;
  back?: { to: string; label: string };
  children: ReactNode;
}

export function PageLayout({ title, actions, back, children }: PageLayoutProps) {
  return (
    <div style={{ minHeight: "100vh" }}>
      <AppHeader />
      <main style={{ maxWidth: "800px", margin: "0 auto", padding: "24px" }}>
        {back && (
          <Link to={back.to} className="no-print" style={{ ...row, gap: "4px", display: "inline-flex", marginBottom: "8px" }}>
            <ArrowLeft size={16} aria-hidden />
            {back.label}
          </Link>
        )}
        <div style={{ ...row, justifyContent: "space-between", marginBottom: "16px" }}>
          <h1 style={{ margin: 0 }}>{title}</h1>
          {actions && <div className="no-print" style={row}>{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}
