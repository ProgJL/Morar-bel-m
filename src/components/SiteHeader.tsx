import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Home, LogOut, Plus, LayoutList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";

export function SiteHeader() {
  const { session } = useSession();
  const navigate = useNavigate();
  const qc = useQueryClient();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-accent">
            <Home className="size-5" />
          </span>
          <span className="font-display text-base font-semibold text-primary sm:text-xl">Morar Belém</span>
        </Link>
        <nav className="flex items-center gap-2">
          {session ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/meus-anuncios" aria-label="Meus anúncios" title="Meus anúncios"><LayoutList className="size-4" /><span className="hidden sm:inline">Meus anúncios</span></Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/anunciar">
                  <Plus className="size-4" /> Anunciar
                </Link>
              </Button>
              <Button variant="ghost" size="icon" onClick={signOut} aria-label="Sair">
                <LogOut className="size-4" />
              </Button>
            </>
          ) : (
            <Button asChild size="sm">
              <Link to="/auth">Entrar e anunciar</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
