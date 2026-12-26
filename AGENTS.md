# AGENTS.md — barkov-devfolio-v2

## Stack
- React 19 + TypeScript 6 + Vite 8 SPA
- Tailwind CSS v4 (no `tailwind.config.js`; CSS via `@import "tailwindcss"` in `src/App.css`)
- shadcn/ui (Radix Lyra style) — components in `components/ui/`
- Phosphor icons (`@phosphor-icons/react`) — not Lucide
- React Router v7 (library mode: `BrowserRouter`, `Routes`, `Route`, `Link`)
- pnpm

## Commands
| Command | Action |
|---------|--------|
| `pnpm dev` | Vite dev server |
| `pnpm build` | `tsc -b && vite build` (typecheck first) |
| `pnpm lint` | ESLint flat config (`.js`) |
| `pnpm preview` | Vite preview |

No test framework configured.

## Paths
- `@/*` alias → project root (e.g. `@/lib/utils`, `@/components/ui/button`)
- Components: `components/` (theme, shared) + `components/ui/` (shadcn primitives)
- Pages: `src/pages/` (public) + `src/pages/dashboard/` (admin CMS, behind `ProtectedRoute`)
- Sections (page content blocks): `src/sections/`
- Data: all content lives in Supabase (`lib/supabase.ts`, shared row types in `lib/types.ts`)
- Dashboard lists: `hooks/use-sortable-table.ts` handles fetch, refetch and drag-to-reorder

## TypeScript quirks
- `verbatimModuleSyntax: true` — use `import type` for type-only imports
- `erasableSyntaxOnly: true` — no enums or namespaces
- `noUnusedLocals` + `noUnusedParameters: true`

## Routing
- SPA with client-side routing via react-router-dom
- `BrowserRouter` wraps `<App>` in `main.tsx`
- Routes defined in `App.tsx`; the dashboard and secondary pages are `lazy()`, so keep heavy deps (TipTap, dnd-kit) out of eagerly loaded files
- Shared layout: `ThemeProvider > Header + main (<Routes/> + Footer)`
- For production, hosting needs SPA fallback (e.g. Vercel `rewrites`, Netlify `_redirects`)

## Theme
- Light/dark toggle via `components/mode-toggle.tsx`
- Default: `"system"` (follows OS preference on first visit)
- Storage key: `vite-ui-theme`

## Porting shadcn/ui components
- Icon library: `phosphor` (not lucide-react)
- Run `pnpm dlx shadcn@latest add <component-name>` inside project root
