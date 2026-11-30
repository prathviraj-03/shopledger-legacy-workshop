# AGENTS.md

## Stack
- Runtime: Node.js (v22+)
- Framework: Express 4
- Testing: Built-in `node:test` (`node --test`)
- Storage: Single JSON database file (`data/db.json`)

## Short Module Map
- `server.js`: App initialization, middleware, static files, and route mounting.
- `config.js`: Tax rates, HSN tax slabs, promo coupon rules, and inventory thresholds.
- `routes/`: Express routers for HTTP endpoints
  - `orders.js`: Order creation, listing, preview, and cancellation routes.
  - `products.js`: Product catalog endpoints.
  - `customers.js`: Customer Khata accounts and settlements.
  - `reports.js`: GST audit, sales summaries, and tax breakdown reports.
- `lib/`: Business logic modules
  - `pricing.js`: Subtotal, coupon calculation, line-item discount apportionment, and GST computation.
  - `tax.js`: HSN rate lookup and CGST/SGST split logic.
  - `coupons.js`: Promo code validation, discounts, and caps.
  - `inventory.js`: Stock verification, reservations, and releases.
  - `orders.js`: Order store helpers, cancellation, and date/status filtering.
  - `ledger.js`: Customer Khata balances, charges, reversals, and settlements.
  - `invoice.js`: Printable HTML invoice rendering and accountant figures.
  - `dates.js`: Date formatting and fiscal year helpers.
  - `store.js`: Reads and writes `data/db.json` and manages audit logs.
- `data/db.json`: Database file storing products, orders, customers, settlements, and audit log.
- `public/`: Static frontend assets (HTML, CSS, JS POS interface).

## Commands
- Start server: `npm start`
- Run test suite: `node --test`
- Revert database changes: `git checkout data/db.json`

## Rules
1. **Write characterization tests before changing behaviour**: Record what the code does today before modifying any business logic.
2. **Change only the module the ticket is about**: Keep diffs minimal and strictly isolated to the ticket's scope.
3. **Tests never touch `data/db.json`**: Always use isolated in-memory test fixtures; do not read or write the live database file in tests.
4. **Add no dependencies**: Do not install new npm packages; utilize standard library and existing project dependencies.
