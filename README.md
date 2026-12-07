# Liquid Glass UI

Apple's **Liquid Glass** material for the web: a React component library built the [shadcn/ui](https://ui.shadcn.com) way, with macOS density on desktop and iOS touch ergonomics on mobile.

[Documentation](https://liquid-glass-ui.createagle.top/docs) · [Components](https://liquid-glass-ui.createagle.top/docs/components) · [Blocks](https://liquid-glass-ui.createagle.top/docs/blocks) · [中文文档](https://liquid-glass-ui.createagle.top/zh/docs)

![Liquid Glass UI components on a colorful wallpaper: media player, control center, notification and weather cards](.github/hero.png)

## Features

- **The full shadcn/ui catalog and more**: nearly 70 components plus complete blocks — data table, rich-text editor, file preview, filter panel and settings layout.
- **Real optical refraction** at the edges of every glass surface, drawn with WebGL2 so Chrome, Safari and Firefox look the same. Without WebGL2, Chromium falls back to SVG backdrop filters and other browsers to frosted glass with the same color and blur.
- **Two native forms**: below `768px`, components switch to iOS sizes and interactions, so a Select becomes a bottom drawer you swipe to dismiss.
- **Adjustable material**: tune transparency and accent color for the whole site or one region, or pass `glass={false}` for a fully opaque component.
- **12 languages built in**, right-to-left layout included, with no i18n framework required.
- **You own the code**: the shadcn CLI copies the source into your project. The component API stays the one you know from shadcn/ui.

## Quick start

You need a React 19 project with Tailwind CSS v4 that has been set up with `npx shadcn@latest init`.

Register the namespace and add a component:

```bash
npx shadcn@latest registry add "@liquid-glass=https://liquid-glass-ui.createagle.top/r/{name}.json"
npx shadcn@latest add @liquid-glass/button
```

Use it:

```tsx
import { Button } from '@/components/ui/button';

export function Actions() {
  return (
    <div className="flex gap-2">
      <Button>Continue</Button>
      <Button variant="secondary">Later</Button>
      <Button variant="secondary" glass={false}>
        Opaque
      </Button>
    </div>
  );
}
```

No provider is required. To set transparency, accent color, language or motion globally, see [Global Settings](https://liquid-glass-ui.createagle.top/docs/liquid-glass).

## Development

The repository holds the components, the shadcn registry and the documentation site (Next.js + Fumadocs, exported as static files).

```bash
pnpm install
pnpm dev             # docs site at http://localhost:3000
pnpm types:check     # route types + TypeScript
pnpm registry:build  # regenerate registry.json and public/r/*.json
pnpm build           # registry + static export to out/
pnpm start           # serve out/
```

| Path | Contents |
| :--- | :--- |
| `components/ui` | Components |
| `components/blocks` | Blocks made of several files |
| `components/demos` | Examples shown in the docs |
| `content/docs` | Documentation in 12 languages |
| `app/liquid-glass.css` | Design tokens, the single source of all glass variables |

Set `NEXT_PUBLIC_SITE_URL` (and `NEXT_PUBLIC_BASE_PATH` for a subpath) when you deploy the docs to another address. Read [`AGENTS.md`](AGENTS.md) (in Chinese) for the architecture and conventions before changing components.

## License

[MIT](LICENSE)

The refraction filter in `components/ui/liquid-lens.tsx` started from
[`@liqui-design/glass`](https://github.com/leefanv/liqui-design) and still contains
portions derived from it. It is used under the MIT License, Copyright (c) 2026 Fan Li;
the full license text is in the header of that file.

The DOM painter in `components/ui/liquid-snapshot.tsx`, which feeds the WebGL2
renderer, is derived from [`liquid-glass`](https://github.com/bilalgursen/liquid-glass)
by Bilal Abdullah Gürşen, used under the MIT License, Copyright (c) 2026 Bilal
Abdullah Gürşen; the full license text is in the header of that file.

Liquid Glass UI is an independent project and is not affiliated with or endorsed by Apple Inc.
