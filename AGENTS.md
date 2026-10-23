<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules
- Listings (imóveis avulsos and empreendimentos) live in one `listings` table distinguished by `kind`; search filtering is a pure function in `src/lib/listings.ts` so it stays testable.
- Seed photos use `seed:N` keys mapped to bundled assets; uploaded photos go to the private `listing-photos` bucket as long-lived signed URLs, because the workspace blocks public buckets.
