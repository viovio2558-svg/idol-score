# idol-score (Cloudflare Worker)
- Admin: `/`   Live screen (OBS, 1920x1080): `/screen`
- Uses the existing D1 binding `DB` (table `idol_kv` is created automatically).
Deploy:
  1. cd idol-score
  2. npx wrangler secret put SUPER_PASSWORD     (admin password for this worker)
  3. npx wrangler deploy
