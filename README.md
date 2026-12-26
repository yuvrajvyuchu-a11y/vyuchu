# vyuchu portfolio

Static site for Cloudflare Workers.

    wrangler.jsonc
    public/index.html  styles.css  script.js  og-image.png  sitemap.xml  robots.txt  _headers
    public/demos/video-editor.html  graphic-designer.html  developer.html

## Deploy
Push to GitHub with the files at the repo root. Cloudflare: no build command, deploy command `npx wrangler deploy`.

## Edit
- Contact details, WhatsApp number and the pre-filled WhatsApp message: top of `public/script.js` (CONFIG).
- To receive form messages in your inbox, add a free Web3Forms key (web3forms.com) or a Formspree URL in CONFIG.
- Prices, delivery, revisions, domain/hosting and exclusions: Pricing section in `public/index.html`.
- The demos in `public/demos/` use placeholder content. Their WhatsApp links contain your number; update them if it changes.
- If you add a custom domain, replace `vyuchu.yuvrajvyuchu.workers.dev` in index.html, sitemap.xml and robots.txt.
