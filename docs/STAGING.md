# Staging preview

The `codex/stage` branch is the frontend staging preview. Its stable Vercel
branch URL is `https://spaceapp-front-git-codex-stage-orbit-10609746.vercel.app`.
The matching backend branch URL is
`https://spaceapp-back-git-codex-stage-orbit-10609746.vercel.app`.

For this frontend branch only, set Preview `NEXT_PUBLIC_API_BASE_URL` to the
backend branch URL and `NEXT_PUBLIC_SITE_URL` to the frontend branch URL.
These public values are baked into each build, so redeploy after changing
either one. Production remains connected to the production API.

The backend staging deployment uses a separate empty Neon project. Test with
synthetic team details only; never enter a real participant's information in
staging.
