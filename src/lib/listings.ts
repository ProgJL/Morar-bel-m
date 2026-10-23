import seed1 from "@/assets/seed-1.jpg";
import seed2 from "@/assets/seed-2.jpg";
import seed3 from "@/assets/seed-3.jpg";
import seed4 from "@/assets/seed-4.jpg";

export const NEIGHBORHOODS = [
  "Nazaré",
  "Batista Campos",
  "Umarizal",
  "Marco",
  "Pedreira",
  "Reduto",
  "Cidade Velha",
  "São Brás",
  "Cremação",
  "Jurunas",
  "Telégrafo",
  "Sacramenta",
  "Souza",
  "Marambaia",
  "Outro",
];

export const PROPERTY_TYPES = ["Apartamento", "Casa", "Cobertura", "Studio", "Kitnet", "Comercial", "Terreno"];

export const STATUS_LABEL: Record<string, string> = {
  na_planta: "Na planta",
  em_obras: "Em obras",
  pronto: "Pronto para morar",
};

export type Listing = {
  id: string;
  owner_id: string | null;
  kind: "imovel" | "empreendimento" | string;
  title: string;
  description: string;
  neighborhood: string;
  address: string;
  deal: "venda" | "aluguel" | string;
  property_type: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number | null;
  status: string | null;
  photos: string[];
  floor_plans: string[];
  advertiser_name: string;
  whatsapp: string;
  created_at: string;
};

export type Filters = {
  bairro?: string | undefined;
  tipo?: "venda" | "aluguel" | undefined;
  min?: number | undefined;
  max?: number | undefined;
  quartos?: number | undefined;
  categoria?: "imovel" | "empreendimento" | undefined;
};

/** Empreendimentos são sempre de venda; "quartos" = mínimo de quartos. */
export function matchesFilters(l: Pick<Listing, "neighborhood" | "deal" | "price" | "bedrooms" | "kind">, f: Filters) {
  if (f.bairro && l.neighborhood !== f.bairro) return false;
  if (f.tipo && l.deal !== f.tipo) return false;
  if (f.categoria && l.kind !== f.categoria) return false;
  if (f.min != null && Number(l.price) < f.min) return false;
  if (f.max != null && Number(l.price) > f.max) return false;
  if (f.quartos != null && l.bedrooms < f.quartos) return false;
  return true;
}

const SEED: Record<string, string> = { "seed:1": seed1, "seed:2": seed2, "seed:3": seed3, "seed:4": seed4 };

export function photoSrc(p: string | undefined): string | null {
  if (!p) return null;
  if (p === "seed:plan") return null;
  return SEED[p] ?? p;
}

export function formatPrice(l: Pick<Listing, "price" | "deal" | "kind">) {
  const v = Number(l.price).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  if (l.kind === "empreendimento") return `a partir de ${v}`;
  return l.deal === "aluguel" ? `${v}/mês` : v;
}

export function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

/** Aceita celular brasileiro com DDD (11 dígitos) e opcional 55. */
export function isValidBrPhone(s: string) {
  const d = onlyDigits(s);
  return /^(55)?[1-9]{2}9\d{8}$/.test(d);
}

export function waLink(phone: string, message: string) {
  let d = onlyDigits(phone);
  if (d.length === 11) d = "55" + d;
  return `https://wa.me/${d}?text=${encodeURIComponent(message)}`;
}
