import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { canManageListing } from "@/lib/listing-management";
import type { Listing } from "@/lib/listings";

export function ListingActions({ listing, userId, onDetail = false }: { listing: Listing; userId?: string | undefined; onDetail?: boolean }) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();
  if (!canManageListing(listing.owner_id, userId)) return null;

  async function remove() {
    if (!userId || deleting) return;
    setDeleting(true);
    try {
      const { data, error } = await supabase.from("listings").delete().eq("id", listing.id).eq("owner_id", userId).select("id").single();
      if (error || !data) throw new Error("Não foi possível excluir o anúncio. Tente novamente.");
      setOpen(false);
      if (onDetail) await navigate({ to: "/meus-anuncios" });
      await qc.invalidateQueries();
      toast.success("Anúncio excluído");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível excluir");
    } finally {
      setDeleting(false);
    }
  }

  return <>
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline" size="sm"><Link to="/editar/$id" params={{ id: listing.id }}><Pencil className="size-4" />Editar</Link></Button>
      <Button variant="outline" size="sm" className="text-destructive" onClick={() => setOpen(true)}><Trash2 className="size-4" />Excluir</Button>
    </div>
    <AlertDialog open={open} onOpenChange={(value) => { if (!deleting) setOpen(value); }}>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>Excluir anúncio?</AlertDialogTitle><AlertDialogDescription>O anúncio “{listing.title}” será removido. Essa ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel><Button variant="destructive" disabled={deleting} onClick={remove}>{deleting ? "Excluindo…" : "Excluir anúncio"}</Button></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}