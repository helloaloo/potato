# HelloAloo - Phase 1 (Homepage)

Static site: HTML5, CSS3 and vanilla JavaScript only. No build step, no dependencies.

## Run locally
Use any static server from this folder, for example:

    python3 -m http.server 8080

Then open http://localhost:8080/ (opening index.html directly also works, except that some browsers restrict `fetch`).

## Deploy
Upload the whole folder to any static host (Netlify, Vercel static, GitHub Pages, Firebase Hosting, shared hosting). All paths are relative.

## Structure
- `index.html` - the single page (Navigation, Potato, About Us, Contact Us, Footer, overlays)
- `css/style.css` - tokens, layout, components
- `css/animations.css` - keyframes, reveals, reduced-motion handling
- `css/responsive.css` - breakpoints
- `js/config.js` - all business values (prices, limits, email, map, Web3Forms, checkout switch)
- `js/translations.js` - English, Hindi, Gujarati strings (placeholders like `{online}` come from config.js)
- `js/main.js` - preferences, language, navigation, overlays, sounds, `startCheckout()`
- `js/contact.js` - contact form validation and Web3Forms submission
- `assets/images/` - the two official animated mascot WebP files (unchanged)

## Contact form
Posts JSON to `https://api.web3forms.com/submit` with `access_key`, `name`, `phone` (as "+91 XXXXXXXXXX"), `message`, `subject`, `from_name` and a hidden `botcheck` honeypot. Success is shown only when the API replies with `success: true`. Web3Forms is used for contact enquiries only. No test emails were sent during development.

## Order Now (Phase 1)
`startCheckout()` in `js/main.js` shows a "coming soon" sheet. In Phase 2: create `checkout.html`, set `checkoutEnabled: true` in `config.js`, and add the secure backend checkout-session creation at the marked comment.

## Owner review needed
- Privacy, Terms, Refund and Delivery policy text in `js/translations.js` (keys `pol.*`) is a short draft based only on the supplied business details. No legal registrations, refund guarantees or deadlines were invented. Have it reviewed (and the Hindi/Gujarati wording checked by a native reader) before launch.
- The transportation charge above 10 KG is not decided: `heavyOrderTransportCharge` is `null` in `config.js`.
- No phone or WhatsApp number is shown, as requested.
- Hindi and Gujarati translations were written for this project and should get a native-speaker proofread.

## Before going live (SEO)
- Uncomment and set `canonical`, `og:url` and `og:image` (absolute URLs) in `index.html` once helloaloo.in is live; add a social preview image.
- Hash links (#about-us, #contact-us) are not separately indexed pages.
- The mascot WebP is 320x320; it stays sharp up to about 400px wide.

## Testing notes
Tested in headless Chromium at 320, 390, 768, 1366 and 1920 px: no horizontal overflow, no script errors, menu, settings, sheet, languages, dark theme, persistence and form flow work. The Web3Forms request was verified against a mocked endpoint only (no real message sent). Not tested on real phones or in Safari/Firefox; Google Fonts were blocked in the test environment, so fallback fonts were used.
