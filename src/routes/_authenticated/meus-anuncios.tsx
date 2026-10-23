import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/ListingCard";
import type { Listing } from "@/lib/listings";

export const Route = createFileRoute("/_authenticated/meus-anuncios")({
  head: () => ({ meta: [{ title: "Meus anúncios — Morar Belém" }, { name: "robots", content: "noindex" }] }),
  component: Mine,
});

function Mine() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const { data: profile } = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()).data,
  });
  const { data, isLoading } = useQuery({
    queryKey: ["mine", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("listings").select("*").eq("owner_id", user.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data as Listing[];
    },
  });

  async function remove(id: string) {
    if (!confirm("Excluir este anúncio?")) return;
    const { error } = await supabase.from("listings").delete().eq("id", id);
    if (error) { toast.error("Não foi possível excluir"); return; }
    toast.success("Anúncio excluído");
    qc.invalidateQueries();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Meus anúncios</h1>
          <p className="text-muted-foreground">
            {profile?.account_type === "construtora" ? `Construtora: ${profile.company_name ?? ""}` : "Conta de proprietário"} · E-mail verificado ✓
          </p>
        </div>
        <Button asChild><Link to="/anunciar"><Plus className="size-4" /> Novo anúncio</Link></Button>
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((l) => (
          <div key={l.id} className="relative">
            <ListingCard l={l} />
            <Button size="icon" variant="destructive" className="absolute right-3 top-3" onClick={() => remove(l.id)} aria-label="Excluir">
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
      </div>
      {!isLoading && data?.length === 0 && <p className="py-12 text-center text-muted-foreground">Você ainda não tem anúncios.</p>}
    </main>
  );
}
