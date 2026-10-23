import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isValidBrPhone, onlyDigits } from "@/lib/listings";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar ou criar conta de anunciante — Morar Belém" },
      { name: "description", content: "Crie sua conta de proprietário ou construtora para anunciar imóveis em Belém." },
      { property: "og:title", content: "Anuncie no Morar Belém" },
      { property: "og:description", content: "Conta para proprietários e construtoras anunciarem imóveis em Belém." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [form, setForm] = useState({ email: "", password: "", full_name: "", phone: "", account_type: "proprietario", company_name: "" });
  const up = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
        if (error) throw error;
        navigate({ to: "/meus-anuncios" });
      } else {
        if (!isValidBrPhone(form.phone)) throw new Error("Informe um celular válido com DDD, ex.: (91) 98888-0000");
        if (form.account_type === "construtora" && !form.company_name.trim()) throw new Error("Informe o nome da construtora");
        const { error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            emailRedirectTo: window.location.origin + "/meus-anuncios",
            data: {
              full_name: form.full_name,
              phone: onlyDigits(form.phone),
              account_type: form.account_type,
              company_name: form.company_name || null,
            },
          },
        });
        if (error) throw error;
        setSent(form.email);
      }
    } catch (err) {
      const m = err instanceof Error ? err.message : "Erro";
      toast.error(m === "Invalid login credentials" ? "E-mail ou senha incorretos" : m === "Email not confirmed" ? "Confirme seu e-mail antes de entrar" : m);
    } finally {
      setLoading(false);
    }
  }

  if (sent)
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <MailCheck className="mx-auto size-12 text-primary" />
        <h1 className="mt-4 text-2xl">Confirme seu e-mail</h1>
        <p className="mt-2 text-muted-foreground">Enviamos um link para <b>{sent}</b>. Depois de confirmar, você já pode anunciar.</p>
      </main>
    );

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl">{mode === "login" ? "Entrar" : "Criar conta de anunciante"}</h1>
      <p className="mt-1 text-muted-foreground">Para anunciar é preciso ter uma conta. Para buscar, não.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border bg-card p-5">
        {mode === "signup" && (
          <>
            <div className="grid grid-cols-2 gap-2">
              {([["proprietario", "Sou proprietário"], ["construtora", "Sou construtora"]] as const).map(([v, l]) => (
                <button type="button" key={v} onClick={() => setForm({ ...form, account_type: v })}
                  className={`rounded-lg border p-3 text-sm font-semibold ${form.account_type === v ? "border-primary bg-primary text-primary-foreground" : ""}`}>
                  {l}
                </button>
              ))}
            </div>
            <div><Label>Seu nome</Label><Input required value={form.full_name} onChange={up("full_name")} /></div>
            {form.account_type === "construtora" && (
              <div><Label>Construtora / incorporadora</Label><Input required value={form.company_name} onChange={up("company_name")} /></div>
            )}
            <div><Label>Celular (WhatsApp)</Label><Input required inputMode="tel" placeholder="(91) 98888-0000" value={form.phone} onChange={up("phone")} /></div>
          </>
        )}
        <div><Label>E-mail</Label><Input required type="email" value={form.email} onChange={up("email")} /></div>
        <div><Label>Senha</Label><Input required type="password" minLength={6} value={form.password} onChange={up("password")} /></div>
        <Button className="w-full" disabled={loading}>{loading ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar conta"}</Button>
      </form>
      <button className="mt-4 w-full text-sm text-primary underline" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
        {mode === "login" ? "Não tem conta? Cadastre-se" : "Já tem conta? Entrar"}
      </button>
    </main>
  );
}
