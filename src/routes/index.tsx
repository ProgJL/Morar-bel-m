import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SearchX } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ListingCard } from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { matchesFilters, NEIGHBORHOODS, type Filters, type Listing } from "@/lib/listings";
import hero from "@/assets/seed-3.jpg";

const num = (v: unknown) => (v === undefined || v === "" || v === null || isNaN(Number(v)) ? undefined : Number(v));

export const Route = createFileRoute("/")({
  validateSearch: (raw: Record<string, unknown>): Filters => {
    const s = raw as { [k: string]: unknown; bairro?: unknown; tipo?: unknown; categoria?: unknown; min?: unknown; max?: unknown; quartos?: unknown };
    return {
    bairro: typeof s.bairro === "string" && s.bairro ? s.bairro : undefined,
    tipo: s.tipo === "venda" || s.tipo === "aluguel" ? s.tipo : undefined,
    categoria: s.categoria === "imovel" || s.categoria === "empreendimento" ? s.categoria : undefined,
    min: num(s.min),
    max: num(s.max),
    quartos: num(s.quartos),
  };
  },
  head: () => ({
    meta: [
      { title: "Morar Belém — Imóveis para alugar e comprar em Belém" },
      { name: "description", content: "Busque apartamentos, casas e lançamentos em Nazaré, Umarizal, Batista Campos, Marco e outros bairros de Belém. Fale direto no WhatsApp." },
      { property: "og:title", content: "Morar Belém — Imóveis em Belém do Pará" },
      { property: "og:description", content: "Aluguel, venda e lançamentos de construtoras em Belém. Contato direto pelo WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

export const listingsQuery = {
  queryKey: ["listings"],
  queryFn: async () => {
    const { data, error } = await supabase.from("listings").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data as Listing[];
  },
};

const selectCls = "h-11 w-full rounded-lg border bg-card px-3 text-sm";

function Index() {
  const f = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const { data, isLoading, error } = useQuery(listingsQuery);
  const set = (patch: Partial<Filters>) => navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });
  const results = (data ?? []).filter((l) => matchesFilters(l, f));

  return (
    <main>
      <section className="relative overflow-hidden">
        <img src={hero} alt="" className="absolute inset-0 size-full object-cover" width={1280} height={864} />
        <div className="absolute inset-0 bg-primary/75" />
        <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-14 text-primary-foreground">
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl">
            Seu próximo lar em Belém, <span className="text-accent">sem intermediário.</span>
          </h1>
          <p className="mt-3 max-w-xl text-primary-foreground/85">
            Imóveis de proprietários e lançamentos de construtoras. Encontrou? Chama no WhatsApp.
          </p>
        </div>
      </section>

      <section className="relative mx-auto -mt-14 max-w-6xl px-4">
        <div className="grid gap-3 rounded-2xl border bg-card p-4 shadow-lg md:grid-cols-6">
          <div className="flex rounded-lg bg-muted p-1 md:col-span-2">
            {([
              [undefined, "Todos"],
              ["venda", "Comprar"],
              ["aluguel", "Alugar"],
            ] as const).map(([v, label]) => (
              <button
                key={label}
                onClick={() => set({ tipo: v })}
                className={`flex-1 rounded-md py-2 text-sm font-semibold transition ${f.tipo === v ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <select aria-label="Bairro" className={selectCls} value={f.bairro ?? ""} onChange={(e) => set({ bairro: e.target.value || undefined })}>
            <option value="">Todos os bairros</option>
            {NEIGHBORHOODS.filter((n) => n !== "Outro").map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <select aria-label="Quartos" className={selectCls} value={f.quartos ?? ""} onChange={(e) => set({ quartos: num(e.target.value) })}>
            <option value="">Quartos</option>
            {[1, 2, 3, 4].map((q) => (
              <option key={q} value={q}>{q}+ quartos</option>
            ))}
          </select>
          <input aria-label="Preço mínimo" type="number" inputMode="numeric" placeholder="Preço mín. (R$)" className={selectCls} value={f.min ?? ""} onChange={(e) => set({ min: num(e.target.value) })} />
          <input aria-label="Preço máximo" type="number" inputMode="numeric" placeholder="Preço máx. (R$)" className={selectCls} value={f.max ?? ""} onChange={(e) => set({ max: num(e.target.value) })} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {([
            [undefined, "Tudo"],
            ["imovel", "Imóveis avulsos"],
            ["empreendimento", "Lançamentos de construtoras"],
          ] as const).map(([v, label]) => (
            <button
              key={label}
              onClick={() => set({ categoria: v })}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium ${f.categoria === v ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto text-sm text-muted-foreground">
            {isLoading ? "Carregando…" : `${results.length} resultado${results.length === 1 ? "" : "s"}`}
          </span>
        </div>
      </section>

      <section className="mx-auto mt-6 max-w-6xl px-4">
        {error && <p className="text-destructive">Não foi possível carregar os anúncios.</p>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)}
          {results.map((l) => (
            <ListingCard key={l.id} l={l} />
          ))}
        </div>
        {!isLoading && results.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
            <SearchX className="size-10" />
            <p>Nenhum imóvel com esses filtros.</p>
            <Button variant="outline" onClick={() => navigate({ search: {} })}>Limpar filtros</Button>
          </div>
        )}
      </section>
    </main>
  );
}
