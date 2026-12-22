# HelloAloo • Phase 2 local checkout demo

Open the HelloAloo folder in VS Code. Start Live Server on index.html and use localhost or 127.0.0.1. Alternatively run the following from this folder.

    python3 -m http.server 8080 --bind 127.0.0.1

Visit http://localhost:8080/ in a modern browser. Use the same tab throughout. Local file URLs have inconsistent session storage and GPS support. A public URL or LAN IP intentionally shows the original coming-soon sheets. Set localDemo to false in js/config.js to see that behaviour locally.

## Walkthrough

1. Select Normal, Baby or Red Aloo. Each uses a separate HTML route and shared JavaScript. The local demo opens only through a product selection. A new session lasts 30 minutes. Reloading clears entered details and starts the form over.
2. Use test details only. Try Test Buyer and 9876543210. Press Send OTP. Type the six digits shown on the page and verify. No SMS is sent. The code expires after 3 minutes or five wrong guesses. Resend becomes available after 30 seconds.
3. Choose Detect my location for a device reading. Coordinates are used locally. If you are outside Shahpur or GPS is unavailable, expand DEMO and choose Inside 1 km. Other fixtures cover outside range, denied permission and poor accuracy.
4. Try 12 Demo Street, Shahpur, Ahmedabad 380001. Confirm the address and submit.
5. Pick any of the 29 weights. Try the 1 kg to 1.5 kg suggestion. Open Order Now, choose UPI and simulate success, pending, failure or cancellation. Pending allows a simulated status check. COD confirms a cash-due demo.
6. Save the demo PNG before leaving. The summary supports repeat downloads and a preview. Refreshing or leaving after completion discards the sample receipt.
7. The header settings change English, Hinglish, Hindi, Gujarati, text size, theme, sound and motion. Sounds are off initially.

## Boundaries

The demo cannot collect money, send OTPs, create live orders or dispatch a delivery. It stores only a temporary product, reference and expiry in session storage. Browser preferences persist as before. The homepage contact form remains connected to Web3Forms and can send a real enquiry. Do not submit test data there.

For prices and delivery slabs see js/config.js and js/pricing.js. The website copy and banner reflect ₹20/kg. Recheck offers and translations if prices change.
