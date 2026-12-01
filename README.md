# New Pratibha Digital Studio — Website

Official multilingual website for New Pratibha Digital Studio, a photography and videography studio based in Boisar, Maharashtra, India.

## Website

- Production site: https://studio-website-d42.pages.dev/
- Languages: English, Hindi, and Marathi
- Site type: Static website (HTML, CSS, and vanilla JavaScript)
- Hosting: Cloudflare Pages

## Main features

- Multilingual home pages and service galleries
- Wedding, pre-wedding, event, and album-design pages
- Responsive layouts for desktop and mobile
- Portfolio gallery and lightbox
- WhatsApp enquiry flow
- Background music control
- Google Analytics 4 and Cloudflare Web Analytics/Insights integration

## Project structure

- `index.html` — language-selection entry page
- `pages/en/` — English pages
- `pages/hi/` — Hindi pages
- `pages/mr/` — Marathi pages
- `css/` — shared stylesheets
- `js/` — navigation, gallery, page behaviour, and music scripts
- `assets/` — images, icons, and audio
- `sitemap.xml` — public, indexable page URLs and language alternates
- `robots.txt` — crawler access rules
- `_headers` — Cloudflare Pages response security headers
- `_redirects` — clean language routes to the corresponding page files

## Local preview

This is a static site and does not require a framework build step. For an accurate local preview, serve the project through a local HTTP server rather than opening HTML files directly with a `file://` URL. Some browser features, relative paths, and analytics requests do not work correctly from `file://`.

With Node.js installed, Cloudflare Wrangler can serve the project locally:

```bash
npx wrangler pages dev .
```

Then open the local URL printed by Wrangler. This command previews the static files; it does not publish the site.

## Deployment

The site is hosted on Cloudflare Pages. Deploy only the intended production branch after reviewing and testing changes. Changes on a preview/maintenance branch should be tested in its Cloudflare Pages preview deployment before merging into the production branch.

No application build command or output directory is required for the current plain-static-file structure. If the hosting configuration changes, update this section to match the actual Cloudflare Pages settings.

## SEO and maintenance notes

- Keep each public page's canonical URL aligned with its sitemap URL.
- Keep the reciprocal `hreflang` links on all three language versions aligned.
- Do not add the language-selection root page to the sitemap while it is intentionally marked `noindex`.
- Update the sitemap whenever public indexable pages are added, removed, or renamed.
- Do not add a `lastmod` date unless it reflects the page's actual significant modification date.
- Test navigation, galleries, audio, forms/WhatsApp links, mobile layout, and browser console errors after changes.
- Verify deployed response headers and Google Search Console indexing separately; repository configuration alone cannot prove that a live deployment or search engine has processed them.

## Rights and permissions

No open-source license is provided with this repository. Unless written permission or a separate license is granted by the rights holder, do not assume that the source code, photography, videos, logo, branding, design assets, or other content may be copied, modified, redistributed, or commercially reused.

Third-party assets, libraries, fonts, and services remain subject to their respective owners' terms. This notice is informational and is not legal advice.
