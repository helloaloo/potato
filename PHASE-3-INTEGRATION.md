# Next integration

The local DemoStore in js/demo.js is disposable. No production checkout service exists. Turning checkoutEnabled on disables the local demo and leaves coming-soon behaviour intact.

- Replace the product selection hook in js/main.js with a server-created expiring session bound to product and browser. Revalidate each step on the backend. A static HTML redirect cannot protect data or authorize an order.
- Connect Firebase Phone Auth and check the ID token on the server. Remove all demo codes and location fixtures from production checkout. Recheck GPS quality, delivery address, stock, allowed weight, prices and fees on the backend. Client GPS is not proof of physical presence.
- Use a server-only FamGateway adapter for Paytm after merchant approval and amount verification tests. Keep secrets out of client files. Match signature, payment status, transaction, order, amount and merchant. Deduplicate retries. Do not confirm on browser return alone.
- Persist orders and notification jobs atomically in Firestore. Set COD to unpaid. Generate expiring delivery codes on the server, protect them with access controls and limit attempts. Render receipts only from trusted confirmed order data.
- Connect seller email through Apps Script and transactional customer SMS via an approved provider. Redact private logs and apply data retention. Validate on phones before going live.
