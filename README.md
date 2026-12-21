# Lloyd’s Local Services

This repository serves [lloydslocalservices.com](https://lloydslocalservices.com/),
a New Hampshire service business website. It contains the public site and
its deployment settings. The site has no package install or build step.

## Preview a change

From this directory, use Python 3 to serve the files on your machine.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Visit `http://127.0.0.1:8000/`. Use the site root so paths to
icons and the privacy notice resolve correctly. Stop the server with Ctrl+C.

**The quote form uses the live FormSubmit endpoint even in a local preview.**
Check form labels, required fields and navigation without submitting the form.
Do not use real customer messages or photographs in tests. Visiting `/#thanks`
checks the confirmation screen only. It cannot confirm email delivery.

## Site map

| Files | Purpose |
|---|---|
| [index.html](index.html) | The island, finished products and project briefs |
| [templates](templates/) | Six interactive examples marked DSS. All reservations, prices and tickets inside the demos are illustrative. |
| [shore](shore/) | Site artwork, font files and licenses, styles and optional interactions |
| [privacy.html](privacy.html) | Public notice covering the quote form and third-party processing |
| [sourceink-privacy.html](sourceink-privacy.html) and [sourcetome-privacy.html](sourcetome-privacy.html) | Preserve old links to the current Dripstatic Studios app privacy notices |
| [CNAME](CNAME), [robots.txt](robots.txt) and [sitemap.xml](sitemap.xml) | Custom domain and search engine settings |
| Icons and [og-image.png](og-image.png) | Browser icons and social previews |
| [photo-disclosure.css](photo-disclosure.css) | Optional styles for future approved project photos. The current page does not load them. |

## Deployment and checks

GitHub Pages serves the repository root on `main`. Review changes in a pull
request. The [Ops Drift Gate check](.github/workflows/ops-drift-gate-audit.yml)
reports service dependencies for review. It cannot test domain ownership,
inbox delivery or third-party retention practices.

Before merging, check the navigation by keyboard and at a narrow screen size,
the `#work` and `#contact` links, the privacy notice and the attachment size
warning. Keep the form destination and the privacy notice consistent.
After merging, check the Pages build, HTTPS and the domain. Never commit
inbox contents, customer files, access credentials or private recovery steps.

## Reuse

This is a public business website. The repository has no open-source license.
Contact [Lloyd’s Local Services](https://lloydslocalservices.com/#contact)
for permission before reusing site text, images or branding.
