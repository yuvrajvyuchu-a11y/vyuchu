# Yuvraj Vyuchu portfolio

Static site for Cloudflare Workers. Layout:

    wrangler.jsonc
    public/index.html  public/styles.css  public/script.js

## Deploy
1. Push this folder to a GitHub repo (files at the repo root).
2. Cloudflare: Workers & Pages > Create > Import the repo. Build command: none. Deploy command: `npx wrangler deploy`.
3. If you want to replace an existing Worker, set "name" in wrangler.jsonc to that Worker's name.

## Before going live
- Contact details are set in `public/script.js` (CONFIG). The form opens the visitor's email app by default. For messages to arrive in your inbox directly, add a free Web3Forms key (web3forms.com) or a Formspree URL there.
- Replace `your-domain.com` in `public/index.html` (canonical, og:url, JSON-LD) with your real domain.
- Check the prices in the Pricing section and edit them to yours.
- Sample projects and testimonials are labelled as fictional. Replace them with real ones when you have them.
