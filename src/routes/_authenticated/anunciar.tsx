import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { isValidBrPhone, NEIGHBORHOODS, onlyDigits, PROPERTY_TYPES } from "@/lib/listings";

export const Route = createFileRoute("/_authenticated/anunciar")({
  head: () => ({ meta: [{ title: "Novo anúncio — Morar Belém" }, { name: "robots", content: "noindex" }] }),
  component: NewListing,
});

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

function NewListing() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: profile } = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()).data,
  });
  const isBuilder = profile?.account_type === "construtora";
  const [saving, setSaving] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [plans, setPlans] = useState<File[]>([]);
  const [f, setF] = useState({
    title: "", description: "", neighborhood: "Nazaré", address: "", deal: "venda", property_type: "Apartamento",
    price: "", bedrooms: "2", bathrooms: "1", area: "", status: "na_planta", whatsapp: "",
  });
  useEffect(() => {
    if (profile && !f.whatsapp) setF((p) => ({ ...p, whatsapp: profile.phone }));
  }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidBrPhone(f.whatsapp)) { toast.error("WhatsApp inválido. Use DDD + número."); return; }
    if (photos.length === 0) { toast.error("Adicione pelo menos uma foto"); return; }
    setSaving(true);
    try {
      const photoUrls = await upload(user.id, photos);
      const planUrls = isBuilder ? await upload(user.id, plans) : [];
      const { data, error } = await supabase.from("listings").insert({
        owner_id: user.id,
        kind: isBuilder ? "empreendimento" : "imovel",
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
        advertiser_name: isBuilder ? profile?.company_name || profile?.full_name || "" : profile?.full_name || "",
        whatsapp: onlyDigits(f.whatsapp),
      }).select("id").single();
      if (error) throw error;
      toast.success("Anúncio publicado!");
      qc.invalidateQueries();
      navigate({ to: "/imovel/$id", params: { id: data.id } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao publicar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl">{isBuilder ? "Anunciar empreendimento" : "Anunciar imóvel"}</h1>
      <p className="text-muted-foreground">
        {isBuilder ? "Informe o status da obra, fotos, plantas e o preço a partir de." : "Venda ou alugue seu imóvel com contato direto."}
      </p>
      <form onSubmit={submit} className="mt-6 grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2">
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
        <div className="sm:col-span-2"><Label>Fotos</Label><Input type="file" accept="image/*" multiple onChange={(e) => setPhotos(Array.from(e.target.files ?? []))} /></div>
        {isBuilder && <div className="sm:col-span-2"><Label>Plantas</Label><Input type="file" accept="image/*" multiple onChange={(e) => setPlans(Array.from(e.target.files ?? []))} /></div>}
        <Button className="sm:col-span-2" disabled={saving}>{saving ? "Publicando…" : "Publicar anúncio"}</Button>
      </form>
    </main>
  );
}
