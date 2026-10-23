import { Link } from "@tanstack/react-router";
import { BedDouble, Building2, MapPin, Ruler } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatPrice, photoSrc, STATUS_LABEL, type Listing } from "@/lib/listings";

export function ListingCard({ l }: { l: Listing }) {
  const img = photoSrc(l.photos[0]);
  return (
    <Link
      to="/imovel/$id"
      params={{ id: l.id }}
      className="group overflow-hidden rounded-xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] bg-muted">
        {img && <img src={img} alt={l.title} loading="lazy" className="size-full object-cover" />}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {l.kind === "empreendimento" ? (
            <Badge className="bg-primary text-primary-foreground">
              <Building2 className="size-3" /> {STATUS_LABEL[l.status ?? ""] ?? "Lançamento"}
            </Badge>
          ) : (
            <Badge className="bg-accent text-accent-foreground">{l.deal === "aluguel" ? "Aluguel" : "Venda"}</Badge>
          )}
        </div>
      </div>
      <div className="space-y-1.5 p-4">
        <p className="text-lg font-bold text-primary">{formatPrice(l)}</p>
        <h3 className="line-clamp-1 font-sans text-base font-semibold">{l.title}</h3>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5" /> {l.neighborhood}
        </p>
        <div className="flex gap-4 pt-1 text-sm text-muted-foreground">
          {l.bedrooms > 0 && (
            <span className="flex items-center gap-1">
              <BedDouble className="size-4" /> {l.kind === "empreendimento" ? "até " : ""}
              {l.bedrooms} qto{l.bedrooms > 1 ? "s" : ""}
            </span>
          )}
          {l.area && (
            <span className="flex items-center gap-1">
              <Ruler className="size-4" /> {Number(l.area)} m²
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
