# HelloAloo 1.5 Enhanced

Run `python3 -m http.server 8080` in the directory containing index.html, then open http://localhost:8080/. No build step is required.

Keep the files together at the site root. The existing mascots are unchanged. The three transparent WebP illustrations in assets/images are animated through CSS on interaction. css/refresh.css holds the latest theme and layout changes.

js/config.js contains current rates, quantity limits in grams, delivery fees in rupees, the share URL and Web3Forms details. js/pricing.js computes totals. If prices change, revise promotions and the social banner as well as text in index.html and js/translations.js. js/main.js handles overlays, sound, sharing and language choices. Sounds start muted.

Checkout remains disabled. Product selection opens an enquiry sheet. No payment services or order collection are included. Keep secrets on the backend. Review draft policies before launching.

Check on Android and iOS as well as desktop, particularly long translations, dark mode, larger text, sounds and share permissions. Web3Forms is connected to the original service. Submitting a real enquiry will send data to that service.
