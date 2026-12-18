# Marketplace CMS Backend Parity

Review date: 2026-07-31

Backend source: `khc_market_backend/tasks/parity`

## Completed

- Added `yarn cms:contract` to guard the CMS contract against marketplace backend DTO changes.
- Converted CMS local/backend IDs to `number` for product, brand, category, attribute, pickup address, club, customer, user, order, media, and location entities.
- Kept URL params and native select values string at browser boundaries only; route/search schemas coerce numeric IDs before domain use.
- Converted catalog/admin status values from `0/1` to explicit string constants such as `active` and `inactive`.
- Updated order/payment status UI to explicit string constants, not numeric magic values.
- Updated media upload aliases to `/admin/media/upload` and `/admin/media/upload-multiple`.
- Updated order admin routes to `/admin/orders` and `/admin/orders/:id`.
- Updated generic select fields to hide numeric sentinel `0` as an empty placeholder and render `Không có dữ liệu` when there are no options.

## Guarded By

- `yarn cms:contract`
- `yarn typecheck`
- `yarn lint`
- `yarn build`

## Deliberate Non-Changes

- Role/admin guard parity remains blocked by backend role schema absence.
- CMS still uses existing feature pages only; no new sync/POS UI was added because no current CMS feature route exists for it.
