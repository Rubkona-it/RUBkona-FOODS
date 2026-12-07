# RUBkona FOODS Restaurant Billing System — Version 1

A mobile-first, local-first restaurant billing prototype built with plain HTML, CSS and JavaScript. No server or installation package is required for the demo.

## Run it

For full PWA/offline behavior, serve the folder over HTTP:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080` in Chrome or Edge. On Android, use the browser menu to add/install it on the home screen.

Opening `index.html` directly also works for normal billing, but service-worker installation is disabled by browser security rules for local files.

## Included in this first version

- Responsive dashboard and touchscreen POS
- Official 43-item menu in UGX across six categories
- Free accompaniment selection for stews
- Cash, MTN MoMo, Airtel Money, card/bank and credit payments
- Split payments and partial settlement of customer credit balances
- Automatic totals, fixed or percentage discounts, change calculation
- Printable receipts / browser “Save as PDF”
- Orders, customers, inventory, expenses and summary reports
- CSV sales export and JSON backup/restore
- Administrator, Manager and Cashier role previews
- Local browser persistence and PWA offline caching

## Important prototype limits

- Data is stored in the browser on the current device.
- “Cloud sync” is represented in the interface but requires a production back end.
- Authentication, manager approval PINs, real payment verification, ingredient recipes and multi-device conflict handling belong in the production phase.
- Use HTTPS when deploying online.
