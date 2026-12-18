import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useHomesQuery } from "../../gql/graphql";
import { PageLayout } from "../../components/layout/PageLayout";
import { card, errorText, muted, primaryButton, row } from "../../components/ui/styles";
import { LotThumbnail } from "../../components/homes/LotThumbnail";
import { errorMessage } from "../../lib/errors";

export function HomesList() {
  const { data, loading, error } = useHomesQuery();
  const homes = data?.homes ?? [];

  return (
    <PageLayout
      title="Your homes"
      actions={
        <Link to="/homes/new" style={primaryButton} data-button>
          <Plus size={16} aria-hidden />
          Add home
        </Link>
      }
    >
      {loading && <p>Loading…</p>}
      {error && <p style={errorText}>{errorMessage(error)}</p>}
      {!loading && !error && homes.length === 0 && (
        <p style={muted}>You have no homes yet. Add one to get started.</p>
      )}
      {homes.map((home) => (
        <Link key={home.id} to={`/homes/${home.id}`} style={{ color: "inherit", textDecoration: "none" }}>
          <div style={{ ...card, ...row, gap: "16px" }}>
            <LotThumbnail geometry={home.parcelGeoJson} />
            <div>
              <h2 style={{ margin: 0, fontSize: "1.3rem" }}>{home.name}</h2>
              <p style={muted}>{home.address}</p>
              <p style={{ ...muted, fontSize: "0.95rem" }}>
                {home.yards.length === 0 ? "No yards yet" : home.yards.map((yard) => yard.name).join(", ")}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </PageLayout>
  );
}
