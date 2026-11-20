import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Bath, BedDouble, Building2, MapPin, MessageCircle, Ruler } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingActions } from "@/components/ListingActions";
import { useSession } from "@/hooks/use-session";
import { formatPrice, photoSrc, STATUS_LABEL, waLink, type Listing } from "@/lib/listings";

export const Route = createFileRoute("/imovel/$id")({
  head: () => ({
    meta: [
      { title: "Imóvel em Belém — Morar Belém" },
      { name: "description", content: "Veja fotos, detalhes e fale direto com o anunciante pelo WhatsApp." },
      { property: "og:title", content: "Imóvel em Belém — Morar Belém" },
      { property: "og:description", content: "Fotos, detalhes e contato direto pelo WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Detail,
});

function FloorPlan({ src }: { src: string }) {
  const img = photoSrc(src);
  if (img) return <img src={img} alt="Planta" className="w-full rounded-lg border bg-card object-contain" loading="lazy" />;
  return (
    <svg viewBox="0 0 300 200" className="w-full rounded-lg border bg-card p-4 text-primary" aria-label="Planta ilustrativa">
      <g fill="none" stroke="currentColor" strokeWidth="3">
        <rect x="10" y="10" width="280" height="180" />
        <line x1="150" y1="10" x2="150" y2="120" />
        <line x1="10" y1="120" x2="220" y2="120" />
        <line x1="220" y1="120" x2="220" y2="190" />
      </g>
      <g fill="currentColor" fontSize="12" fontFamily="sans-serif">
        <text x="55" y="65">Quarto</text>
        <text x="200" y="65">Suíte</text>
        <text x="80" y="160">Sala / Varanda</text>
        <text x="235" y="160">Cozinha</text>
      </g>
    </svg>
  );
}

function Detail() {
  const { session } = useSession();
  const { id } = Route.useParams();
  const [idx, setIdx] = useState(0);
  const { data: l, isLoading } = useQuery({
    queryKey: ["listing", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("listings").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data as Listing | null;
    },
  });

  if (isLoading) return <div className="mx-auto max-w-6xl p-4"><Skeleton className="h-[420px] rounded-2xl" /></div>;
  if (!l)
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="text-2xl">Anúncio não encontrado</h1>
        <Link to="/" className="mt-4 inline-block text-primary underline">Voltar à busca</Link>
      </div>
    );

  const isEmp = l.kind === "empreendimento";
  const photos = l.photos.map(photoSrc).filter(Boolean) as string[];
  const msg = isEmp
    ? `Olá! Tenho interesse no empreendimento "${l.title}" (${l.neighborhood}) que vi no Morar Belém.`
    : `Olá! Vi seu anúncio "${l.title}" no Morar Belém e tenho interesse.`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Voltar à busca
      </Link>
      <div className="mb-4"><ListingActions listing={l} userId={session?.user.id} onDetail /></div>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="overflow-hidden rounded-2xl bg-muted">
            {photos[idx] && <img src={photos[idx]} alt={l.title} className="aspect-[3/2] w-full object-cover" />}
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {photos.map((p, i) => (
                <button key={i} onClick={() => setIdx(i)} className={`shrink-0 overflow-hidden rounded-lg border-2 ${i === idx ? "border-primary" : "border-transparent"}`}>
                  <img src={p} alt="" className="h-16 w-24 object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {isEmp ? (
              <>
                <Badge className="bg-primary text-primary-foreground"><Building2 className="size-3" /> Empreendimento</Badge>
                {l.status && <Badge className="bg-accent text-accent-foreground">{STATUS_LABEL[l.status]}</Badge>}
              </>
            ) : (
              <Badge className="bg-accent text-accent-foreground">{l.deal === "aluguel" ? "Para alugar" : "À venda"}</Badge>
            )}
            <Badge variant="outline">{l.property_type}</Badge>
          </div>
          <h1 className="mt-3 text-3xl font-semibold md:text-4xl">{l.title}</h1>
          <p className="mt-2 flex items-center gap-1 text-muted-foreground">
            <MapPin className="size-4" /> {l.address ? `${l.address} · ` : ""}{l.neighborhood}, Belém - PA
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              [BedDouble, l.bedrooms, isEmp ? "quartos (até)" : "quartos"],
              [Bath, l.bathrooms, "banheiros"],
              [Ruler, l.area ? `${Number(l.area)} m²` : "—", "área"],
            ].map(([Icon, v, label], i) => {
              const I = Icon as typeof Bath;
              return (
                <div key={i} className="rounded-xl border bg-card p-3 text-center">
                  <I className="mx-auto size-5 text-primary" />
                  <p className="mt-1 font-semibold">{String(v)}</p>
                  <p className="text-xs text-muted-foreground">{String(label)}</p>
                </div>
              );
            })}
          </div>

          <h2 className="mt-8 text-xl">Descrição</h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed">{l.description || "Sem descrição."}</p>

          {isEmp && l.floor_plans.length > 0 && (
            <>
              <h2 className="mt-8 text-xl">Plantas</h2>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {l.floor_plans.map((p, i) => <FloorPlan key={i} src={p} />)}
              </div>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">{isEmp ? "Preço" : l.deal === "aluguel" ? "Aluguel" : "Valor de venda"}</p>
            <p className="text-3xl font-bold text-primary">{formatPrice(l)}</p>
            <p className="mt-4 text-sm text-muted-foreground">{isEmp ? "Construtora / incorporadora" : "Anunciado por"}</p>
            <p className="font-semibold">{l.advertiser_name || "Anunciante"}</p>
            <a
              href={waLink(l.whatsapp, msg)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-whatsapp font-semibold text-whatsapp-foreground transition hover:opacity-90"
            >
              <MessageCircle className="size-5" />
              {isEmp ? "Falar com a equipe de vendas" : "Chamar no WhatsApp"}
            </a>
            {isEmp && <p className="mt-3 text-xs text-muted-foreground">Consulte a equipe de vendas sobre unidades e condições.</p>}
          </div>
        </aside>
      </div>
    </main>
  );
}
