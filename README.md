# ZIMAX webshop

Custom storefront for ZIMAX (Senta, Kanjiža, Ada). Serbian is the default language. Hungarian uses the same pages through public URL aliases.

The shop is meant to run on a Heroku web dyno with Postgres. Nothing in this repository creates a Heroku app, a database addon, or a Cloudflare R2 bucket.

## Run locally

Postgres 16, with a database the app can read and write:

```bash
cp .env.example .env.local
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000/sr. The root path redirects to `/sr`.

`data/catalog.json` is the public catalog captured from the current Sellvio shop (3454 products, both languages, categories, and brands). Refresh it with `npm run catalog:fetch`, then seed again. Seeding replaces catalog rows. It does not delete orders, carts, newsletter signups, or contact messages.

## Heroku

The Node.js buildpack should be enough:

- `heroku-postbuild` runs `next build`
- `Procfile` release runs `node scripts/migrate.mjs`
- `Procfile` web runs `node scripts/start.mjs`, which starts Next on `$PORT`

Set `DATABASE_URL` from the Postgres addon (Essential Postgres is the planned size; this repo does not provision it). SSL is enabled for any host other than localhost. The pool stays small (`PG_POOL_MAX`, default 5) so a small Postgres plan is not exhausted.

After the first deploy, load the catalog once:

```bash
heroku run npm run db:seed
```

Optional:

- `SYNC_TOKEN` — shared secret for the ERP ingest. Leave it unset and `/api/sync/catalog` stays disabled (HTTP 503).
- `R2_PUBLIC_BASE_URL` and product `image_key` — when both are present, product images are served from that public base. Until then the imported Sellvio image URLs are used. Upload to R2 is intentionally not implemented here.

## URLs

Serbian keeps the current paths, for example `/sr/<slug>/proizvod/<id>` and `/sr/<slug>/proizvodi/<id>`. Hungarian public paths stay `/hu/<slug>/termek/<id>` and `/hu/<slug>/termekek/<id>`, plus `/hu/kosar`, `/hu/kapcsolat`, and the other live aliases. Rewrites map those onto the Serbian route files. A `.html` suffix on the old static pages is accepted.

## Orders and payments

Checkout creates an order with status `requested` and payment method `order_request`. Card payment through ProCredit / Quipu (hosted page, mTLS) is not wired up and must not be treated as live. Quick buy (`?buy=<id>&qty=`) orders that one product. A normal checkout orders the cart and then clears it.

## ERP sync

The shop does not open a connection into the shop network. An agent on that network pushes a catalog:

`POST /api/sync/catalog` with `Authorization: Bearer <SYNC_TOKEN>`.

```json
{
  "source": "erp",
  "categories": [
    { "externalId": "TEA", "parentExternalId": null, "names": { "sr": { "name": "Čajevi", "slug": "cajevi" } } }
  ],
  "products": [
    {
      "externalId": "ERP-1",
      "sku": "5449000131843",
      "id": 545,
      "priceGross": 189.99,
      "vatRate": 20,
      "orderable": true,
      "brandName": "Coca-Cola",
      "imageKey": "products/545.jpg",
      "categoryExternalIds": ["TEA"],
      "names": { "sr": { "name": "Coca Cola Zero 2L", "slug": "coca-cola-zero-2l" } }
    }
  ]
}
```

Products match `external_id`, then an explicit numeric `id` (keeps the public URL), then `sku`. New ERP-only rows get ids above the current maximum so they do not collide with Sellvio ids.

## Images

`resolveImage` in `src/lib/images.ts` is the only place that turns a product into an image URL. A later R2 upload job should set `image_key` and `R2_PUBLIC_BASE_URL`.

## Out of scope

Admin, courier booking, fiscalization, and the full legal texts. Privacy, terms, personal-data, and withdrawal pages say that the official text is not part of this version. Delivery facts that are already published (GLS, 400 RSD, free over 6000 RSD, 2–5 working days) are kept, and the payment step is described as an order request.
