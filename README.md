# GSTCalc India

A static, browser-only GST calculator website built with HTML, CSS and vanilla JavaScript.

## Included
- GST Calculator
- GST Inclusive Calculator
- GST Exclusive Calculator
- CGST Calculator
- SGST Calculator
- IGST Calculator
- Reverse GST Calculator
- Multi-line GST Invoice Calculator
- Copy-results and reset controls
- About, Contact, Privacy Policy and Disclaimer sections
- Responsive navigation and mobile layout
- No backend, database, paid API or build step

## Run locally
Open `index.html` in a modern browser. For a local web server, run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to Cloudflare Pages
1. Create a Git repository and upload `index.html`, `styles.css`, `app.js` and `README.md` to its root.
2. In Cloudflare Dashboard, open **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repository.
4. Use **no build command** and set the build output directory to `/` (repository root).
5. Deploy.

Alternatively, use Cloudflare Pages direct upload and upload the project files. No environment variables are required.

## Before publishing
- Replace `your-email@example.com` in `index.html` with a monitored contact email.
- Replace the canonical URL (`./`) with the final production URL.
- If you add analytics, ads, contact forms or other third-party services, update the privacy policy accordingly.
- Consider having the legal wording and tax treatment reviewed before publishing.

## Calculation notes
For a taxable amount `B` and GST rate `r`:
- GST = `B × r / 100`
- GST-inclusive taxable value = `inclusive amount / (1 + r / 100)`
- Intra-state split = total GST divided equally into CGST and SGST
- Inter-state split = total GST shown as IGST

This is a general arithmetic tool. It does not decide the legally applicable rate, classification, place of supply, exemptions, input tax credit, cess or invoice compliance. Verify the applicable rules independently.
