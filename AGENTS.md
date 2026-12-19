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

- External deployments use Nitro's Node server preset; `scripts/hosting-build.mjs` (called before `defineConfig`) replaces invalid host-panel public connection values with the repository `.env` ones and bundles CDN-pointer images, and `src/server.ts` redirects any missing one — a bad panel field or failed download must never block or break a deployment. Lovable keeps its platform target.
