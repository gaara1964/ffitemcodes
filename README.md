# FF Item Codes

A responsive, searchable Free Fire item catalogue built with React and Vite. It reads the live item feed from the same public source used by [FF Item Library](https://ff-item.netlify.app/), rather than shipping a frozen local copy.

## Features

- Live item data: fetches `https://ff-item.netlify.app/data.msgpack.gz`, decompresses the MessagePack feed, and normalizes the records at request time.
- Source-backed art: item artwork loads by item ID from `https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/{itemID}.png` with a raw GitHub fallback.
- Search by item name, item ID, icon ID, description, OB tag, type, or rarity.
- Filters for OB update (`o`), item type (`t`), and rarity (`r`).
- URL-compatible filters. For example, `?o=ob55&r=GREEN&t=top` resolves to OB55 + Uncommon + Top, matching the source site's query convention.
- Sort controls, paginated item cards, bulk-copy for the visible page, item-detail modal, item-ID copy, and shareable item links.
- Automatic refresh every five minutes while the page is open, plus a manual **Sync** action.
- A short server-side cache (60 seconds) helps limit repeated downloads of the source dataset.

## Run locally

```bash
npm install
npm run dev
```

The Vite development middleware at `/api/items` reads and decodes the live upstream feed, so the local app uses the same data path as the deployed version.

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

Import `gaara1964/ffitemcodes` into Vercel. Keep the detected Vite settings: build command `npm run build`, output directory `dist`, install command `npm install`. No environment variables or database are required.

`api/items.js` is a Vercel Node.js Function. It fetches the upstream compressed MessagePack data, decodes it, returns compact gzip-compressed JSON, and sets a one-minute edge cache.

## Source mapping

| URL parameter | Feed field | Example |
|---|---|---|
| `o` | `tag` | `o=ob55` |
| `t` | `type` | `t=top` |
| `r` | `Rare` | `r=GREEN` |

Other optional parameters used by this app: `q` for search, `sort` for sort order, and `item` to open a detail modal by item ID.

## Data and attribution

The app does not copy or rehost the item dataset or PNG artwork. The source item feed and item-image CDN are fetched at runtime. Source-site changes to item records and icons become visible as the upstream feed and caches refresh. This is an unofficial fan-made browser and is not affiliated with Garena or Free Fire. Keep attribution and respect the source project's usage terms.
