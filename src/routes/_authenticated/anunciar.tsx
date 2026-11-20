import { createFileRoute } from "@tanstack/react-router";
import { ListingForm } from "@/components/ListingForm";

export const Route = createFileRoute("/_authenticated/anunciar")({
  head: () => ({ meta: [{ title: "Novo anúncio — Morar Belém" }, { name: "description", content: "Publique seu imóvel ou empreendimento em Belém." }, { property: "og:title", content: "Novo anúncio — Morar Belém" }, { property: "og:description", content: "Anuncie imóveis e empreendimentos em Belém." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: NewListing,
});

function NewListing() {
  const { user } = Route.useRouteContext();
  return <ListingForm userId={user.id} />;
}
