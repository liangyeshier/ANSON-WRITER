# ANSON WRITER

ANSON WRITER is a local-first Electron writing workspace derived from an older private product.

This open-source copy removes private cloud login, payment, membership checks, admin tools, automatic update endpoints, build obfuscation, historical backups, bundled dependencies, and proprietary prompt/style matrices.

## Local Usage

```bash
npm install
npm start
```

On first launch, choose a model provider and optionally save your own API key locally. You can also skip API setup and use the editor, bookshelf, import/export, roles, lore, and local project management features without connecting to a private server.

## Included

- Local Electron desktop app
- Bookshelf and writing workspace
- Local project data through `electron-store`
- Import/export helpers
- User-owned API key configuration for compatible chat-completion providers

## Removed From The Private Build

- Private server IPs and cloud update endpoints
- Login, registration, SMS, payment, membership, admin, and forced-update flows
- Obfuscated build output and bundled `node_modules`
- Backups, zip archives, and old service snapshots
- Proprietary AI prompt matrices and style-reference databases

## Notes

Some advanced AI features are intentionally stubbed in this open-source build. They now show a local notice instead of running private prompt logic.
