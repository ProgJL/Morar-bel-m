import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ListingForm } from "@/components/ListingForm";
import type { Listing } from "@/lib/listings";

export const Route = createFileRoute("/_authenticated/editar/$id")({
  head: () => ({ meta: [
    { title: "Editar anúncio — Morar Belém" },
    { name: "description", content: "Atualize os dados, fotos e plantas do seu anúncio no Morar Belém." },
    { property: "og:title", content: "Editar anúncio — Morar Belém" },
    { property: "og:description", content: "Gerencie seu anúncio de imóvel ou empreendimento em Belém." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: EditListing,
});

function EditListing() {
  const { user } = Route.useRouteContext();
  const { id } = Route.useParams();
  const { data, isPending, error } = useQuery({
    queryKey: ["edit-listing", user.id, id],
    queryFn: async () => {
      const { data, error } = await supabase.from("listings").select("*").eq("id", id).eq("owner_id", user.id).maybeSingle();
      if (error) throw error;
      return data as Listing | null;
    },
  });
  if (isPending) return <main className="mx-auto max-w-2xl px-4 py-8">Carregando anúncio…</main>;
  if (error || !data) return <main className="mx-auto max-w-2xl px-4 py-8"><h1 className="text-2xl">{error ? "Não foi possível carregar o anúncio" : "Anúncio não encontrado nesta conta"}</h1><Link to="/meus-anuncios" className="mt-4 inline-block text-primary underline">Meus anúncios</Link></main>;
  return <ListingForm key={data.id} userId={user.id} listing={data} />;
}