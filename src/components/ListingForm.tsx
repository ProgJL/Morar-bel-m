import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { isValidBrPhone, NEIGHBORHOODS, onlyDigits, photoSrc, PROPERTY_TYPES, type Listing } from "@/lib/listings";

const sel = "h-10 w-full rounded-md border bg-card px-3 text-sm";

async function upload(userId: string, files: File[]) {
  const urls: string[] = [];
  for (const f of files) {
    const path = `${userId}/${crypto.randomUUID()}-${f.name.replace(/[^\w.]/g, "_")}`;
    const { error } = await supabase.storage.from("listing-photos").upload(path, f);
    if (error) throw error;
    const { data, error: e2 } = await supabase.storage.from("listing-photos").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    if (e2) throw e2;
    urls.push(data.signedUrl);
  }
  return urls;
}

export function ListingForm({ userId, listing }: { userId: string; listing?: Listing }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: profile } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()).data,
  });
  const isBuilder = listing ? listing.kind === "empreendimento" : profile?.account_type === "construtora";
  const [saving, setSaving] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [plans, setPlans] = useState<File[]>([]);
  const [keptPhotos, setKeptPhotos] = useState(listing?.photos ?? []);
  const [keptPlans, setKeptPlans] = useState(listing?.floor_plans ?? []);
  const [f, setF] = useState({
    title: listing?.title ?? "", description: listing?.description ?? "", neighborhood: listing?.neighborhood ?? "Nazaré", address: listing?.address ?? "", deal: listing?.deal ?? "venda", property_type: listing?.property_type ?? "Apartamento",
    price: listing ? String(listing.price) : "", bedrooms: String(listing?.bedrooms ?? 2), bathrooms: String(listing?.bathrooms ?? 1), area: listing?.area != null ? String(listing.area) : "", status: listing?.status ?? "na_planta", whatsapp: listing?.whatsapp ?? "",
  });
  useEffect(() => {
    if (profile && !f.whatsapp) setF((p) => ({ ...p, whatsapp: profile.phone }));
  }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidBrPhone(f.whatsapp)) { toast.error("WhatsApp inválido. Use DDD + número."); return; }
    if (photos.length + keptPhotos.length === 0) { toast.error("Adicione pelo menos uma foto"); return; }
    setSaving(true);
    try {
      const photoUrls = [...keptPhotos, ...await upload(userId, photos)];
      const planUrls = isBuilder ? [...keptPlans, ...await upload(userId, plans)] : [];
      const values = {
        title: f.title,
        description: f.description,
        neighborhood: f.neighborhood,
        address: f.address,
        deal: isBuilder ? "venda" : f.deal,
        property_type: f.property_type,
        price: Number(f.price),
        bedrooms: Number(f.bedrooms),
        bathrooms: Number(f.bathrooms),
        area: f.area ? Number(f.area) : null,
        status: isBuilder ? f.status : null,
        photos: photoUrls,
        floor_plans: planUrls,
        advertiser_name: listing?.advertiser_name ?? (isBuilder ? profile?.company_name || profile?.full_name || "" : profile?.full_name || ""),
        whatsapp: onlyDigits(f.whatsapp),
      };
      const request = listing
        ? supabase.from("listings").update(values).eq("id", listing.id).eq("owner_id", userId)
        : supabase.from("listings").insert({ ...values, owner_id: userId, kind: isBuilder ? "empreendimento" : "imovel" });
      const { data, error } = await request.select("id").single();
      if (error) throw error;
      toast.success(listing ? "Anúncio atualizado!" : "Anúncio publicado!");
      qc.invalidateQueries();
      navigate({ to: "/imovel/$id", params: { id: data.id } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível salvar o anúncio");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl">{listing ? "Editar anúncio" : isBuilder ? "Anunciar empreendimento" : "Anunciar imóvel"}</h1>
      <p className="text-muted-foreground">
        {isBuilder ? "Informe o status da obra, fotos, plantas e o preço a partir de." : "Venda ou alugue seu imóvel com contato direto."}
      </p>
      <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Label>{isBuilder ? "Nome do empreendimento" : "Título do anúncio"}</Label><Input required value={f.title} onChange={up("title")} /></div>
        {isBuilder ? (
          <div><Label>Status</Label>
            <select className={sel} value={f.status} onChange={up("status")}>
              <option value="na_planta">Na planta</option><option value="em_obras">Em obras</option><option value="pronto">Pronto</option>
            </select>
          </div>
        ) : (
          <div><Label>Tipo de negócio</Label>
            <select className={sel} value={f.deal} onChange={up("deal")}>
              <option value="venda">Venda</option><option value="aluguel">Aluguel</option>
            </select>
          </div>
        )}
        <div><Label>Tipo de imóvel</Label>
          <select className={sel} value={f.property_type} onChange={up("property_type")}>{PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        </div>
        <div><Label>Bairro</Label>
          <select className={sel} value={f.neighborhood} onChange={up("neighborhood")}>{NEIGHBORHOODS.map((n) => <option key={n}>{n}</option>)}</select>
        </div>
        <div><Label>Endereço</Label><Input value={f.address} onChange={up("address")} placeholder="Rua, número" /></div>
        <div><Label>{isBuilder ? "Preço a partir de (R$)" : f.deal === "aluguel" ? "Aluguel mensal (R$)" : "Preço (R$)"}</Label><Input required type="number" min={1} value={f.price} onChange={up("price")} /></div>
        <div><Label>Área (m²)</Label><Input type="number" value={f.area} onChange={up("area")} /></div>
        <div><Label>{isBuilder ? "Quartos (máx.)" : "Quartos"}</Label><Input type="number" min={0} value={f.bedrooms} onChange={up("bedrooms")} /></div>
        <div><Label>Banheiros</Label><Input type="number" min={0} value={f.bathrooms} onChange={up("bathrooms")} /></div>
        <div className="sm:col-span-2"><Label>Descrição</Label><Textarea rows={4} value={f.description} onChange={up("description")} /></div>
        <div className="sm:col-span-2"><Label>{isBuilder ? "WhatsApp da equipe de vendas" : "Seu WhatsApp"}</Label><Input required value={f.whatsapp} onChange={up("whatsapp")} placeholder="(91) 98888-0000" /></div>
        <div className="sm:col-span-2"><Label>Fotos</Label><MediaItems items={keptPhotos} onRemove={(i) => setKeptPhotos((p) => p.filter((_, n) => n !== i))} label="foto" /><Input type="file" accept="image/*" multiple onChange={(e) => setPhotos(Array.from(e.target.files ?? []))} /></div>
        {isBuilder && <div className="sm:col-span-2"><Label>Plantas</Label><MediaItems items={keptPlans} onRemove={(i) => setKeptPlans((p) => p.filter((_, n) => n !== i))} label="planta" /><Input type="file" accept="image/*" multiple onChange={(e) => setPlans(Array.from(e.target.files ?? []))} /></div>}
        <div className="flex flex-wrap gap-3 sm:col-span-2"><Button disabled={saving || (!listing && !profile)}>{saving ? "Salvando…" : listing ? "Salvar alterações" : "Publicar anúncio"}</Button><Button asChild variant="outline" disabled={saving}><Link to="/meus-anuncios">Cancelar</Link></Button></div>
      </form>
    </main>
  );
}

function MediaItems({ items, onRemove, label }: { items: string[]; onRemove: (index: number) => void; label: string }) {
  return <div className="my-2 flex flex-wrap gap-3">{items.map((item, i) => {
    const src = photoSrc(item);
    return <div key={`${item}-${i}`} className="w-28">
      {src ? <img src={src} alt={`${label} ${i + 1}`} className="h-20 w-28 rounded-md border object-cover" /> : <div className="grid h-20 place-items-center rounded-md border bg-muted text-xs">Planta ilustrativa</div>}
      <Button type="button" variant="ghost" size="sm" onClick={() => onRemove(i)} aria-label={`Remover ${label} ${i + 1}`}>Remover</Button>
    </div>;
  })}</div>;
}
