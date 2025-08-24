# Dynamic Static Starter

A minimal, production-safe starter to build and deploy a **Dynamic Static** site on your own server.

## What you get
- Build pipeline → `dist/`
- Service Worker caching for `/data/*.json`
- Safe deploy wrapper (`scripts/safe-rsync.sh`) with marker-file guard
- GitHub Actions: AI review (stub) → build → deploy (dev) → tag-guarded prod

## Quick start
1. **Use this template** to create your repo.
2. (Optional) Add JSON data files to `data/` (they'll be served and cached under `/data/<name>.json`).
3. Run a local build:
	```bash
	npm run build:site
	```
	This creates `dist/` by copying `public/` and `data/` then generating `data/manifest.json` and `sw.js`.
4. Deploy (CI or manually with `scripts/safe-rsync.sh`). Set repo secrets for deploy (optional): `SSH_*`, `WEBROOT_*`.
5. Workflow: push to `develop` → dev deploy (dry-run first). Tag `v1.0.0` on `main` → prod (dry-run first).

Docs: see [docs/echo-orchestrator-guide.md](docs/echo-orchestrator-guide.md)

### Notes
The service worker version-caches data assets using a deterministic content hash (stable if file contents unchanged). Old data caches are purged on activation.

Planned extensions (scaffolded in `scripts/build.js` comments): markdown rendering, template application, and asset fingerprinting. Let us know when to enable them.

