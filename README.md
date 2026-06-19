# Corvex Logistics — Website

Static website for **Corvex Logistics Ltd**, a DGSM-licensed mineral dealer and export logistics company based in Kampala, Uganda.

Live site: [corvexlogistic.com](https://corvexlogistic.com)

## Stack

- Static HTML / CSS / Vanilla JS
- Apache shared hosting (`.htaccess`)
- Node.js + Express dev server (`server.js`, port 5080)

## Pages

| File | URL |
|------|-----|
| `index.html` | `/` |
| `about.html` | `/about` |
| `services.html` | `/services` |
| `minerals.html` | `/minerals` |
| `process.html` | `/process` |
| `invest.html` | `/invest` |
| `insurance.html` | `/insurance` |
| `buy-gold.html` | `/buy-gold` |
| `compliance.html` | `/compliance` |
| `tracking.html` | `/tracking` |
| `contact.html` | `/contact` |
| `404.html` | Catch-all error page |

## Dev server

```bash
npm install
node server.js
# → http://localhost:5080
```

## Brand constraints

- Colors: `#0A2342` (navy) · `#D4AF37` (gold) · `#FFFFFF` · `#333333`
- No gradients, no `rgba()` backgrounds
- Fonts: Cormorant Garamond (headings) · Inter (body)

## Contact info (canonical)

- Address: Plot 14, Kololo Avenue, Kampala, Uganda
- Phone / WhatsApp: +256 708 647 752
- Trade desk: trade@corvexlogistic.com
- Hours: Mon–Fri 08:00–18:00 · Sat 09:00–13:00
