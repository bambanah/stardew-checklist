# Stardew Valley Checklist

Run `pnpm install`, then `pnpm dev` and open http://localhost:3000. `pnpm build` writes the static site to `dist/`, and `pnpm preview` builds it and serves it locally with Wrangler.

## Deploying to Cloudflare Workers

The site deploys as a static-assets Worker configured in `wrangler.jsonc`. Run `pnpm exec wrangler login` once, then `pnpm cf:deploy` to build and deploy. `pnpm cf:preview` builds and uploads a Preview instead.

## Credits

The sprites for Stardew Valley Expanded items come from [Stardew Valley Expanded](https://github.com/FlashShifter/StardewValleyExpanded), copyright (c) 2019 Devin Hedegaard "FlashShifter", used under the [MIT License](https://github.com/FlashShifter/StardewValleyExpanded/blob/master/LICENSE).
