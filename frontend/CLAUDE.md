# CLAUDE.md — Project Guidelines

## Quick Reference

- **Framework**: Next.js 16 with React 19 and the App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4 with global styles in `src/app/globals.css`
- **Internationalization**: `next-intl`
- **State and Data**: React context, hooks, and SWR; API access through Axios services
- **Architecture**: Route-first App Router with feature-oriented components and shared infrastructure
- **Code Generation**: Do not add code generation unless explicitly requested

## Project Structure

- `src/app/` contains the App Router entry points, route groups, layouts, and pages.
- `src/app/[country]/[locale]/` is the main localized app shell.
- `src/components/` contains feature and shared UI, grouped by domain.
- `src/contexts/` contains app-wide React context providers.
- `src/hooks/` contains reusable client hooks.
- `src/services/api/` contains API clients and domain services.
- `src/utils/` contains pure helpers and generated country and locale helpers.
- `src/constants/` contains shared constants.
- `src/types/` contains shared TypeScript types.
- `src/validators/` contains validation schemas and helpers.
- `messages/` contains translation JSON files.
- `public/` contains static assets.

## Routing And Layouts

- The root route in `src/app/page.tsx` redirects to the default country and locale.
- Country validation lives in `src/app/[country]/layout.tsx`.
- Locale-aware rendering happens in `src/app/[country]/[locale]/layout.tsx`.
- Localized metadata should come from `next-intl` translations when possible.
- Keep route logic in `src/app/`; do not move routing concerns into shared components.

## Data Flow

- Prefer server components for data fetching when the data is needed for initial render.
- Use `src/services/api/*` for network access instead of calling `fetch` or Axios directly inside UI components.
- Use SWR for client-side revalidation and shared cached data when needed.
- Use React context for cross-cutting state such as auth, cart, layout, toast, and user state.
- Keep business logic out of presentational components.

## Component Boundaries

- Put route-specific UI in `src/app/[country]/[locale]/...` only when it is tied to that route.
- Put reusable feature components in the relevant folder under `src/components/`.
- Put truly shared primitives in `src/components/shared/`.
- Keep `src/components/layout/` limited to shell, navigation, footer, and app chrome.
- Keep `src/components/product/`, `src/components/checkout/`, `src/components/search/`, and similar folders focused on a single domain.
- Use `src/components/shared/ui/` for common UI building blocks.

## React And Next.js Conventions

- Use server components by default; add `use client` only when interactivity requires it.
- Use `next/navigation` for navigation and redirects in App Router code.
- Use `next-intl` routing helpers from `src/i18n/routing.ts` for locale-aware navigation.
- Use `Metadata` and route-level `generateMetadata` where a page needs dynamic metadata.
- Prefer small, composable components over large monoliths.
- Keep hooks pure and reusable; do not hide side effects inside render logic.

## API And Services

- Centralize Axios configuration in `src/config/axios.ts`.
- Keep domain API methods in `src/services/api/` and name them by capability, such as `auth-service.ts` or `cart-service.ts`.
- Keep request/response shaping close to the service layer, not in views.
- Reuse shared helpers from `src/utils/` for cookies, tokens, formatting, and generated locale data.

## Styling And UI

- Prefer Tailwind utilities and existing global styles over introducing new styling systems.
- Keep component styling consistent with the current visual language.
- Use `motion/react` only when animation adds clear value.
- Reuse shared UI patterns instead of duplicating layout and spacing logic.

## Naming Conventions

| Element    | Convention          | Example                                        |
| ---------- | ------------------- | ---------------------------------------------- |
| Files      | kebab-case          | `product-listing.tsx`                          |
| Components | PascalCase          | `ProductListing`                               |
| Hooks      | `useXxx`            | `useNavigation`                                |
| Contexts   | `XxxProvider`       | `cart-provider`                                |
| Services   | `xxx-service.ts`    | `cart-service.ts`                              |
| Routes     | App Router segments | `src/app/[country]/[locale]/products/page.tsx` |

## Do Not

- Do not add Redux, Zustand, or another global state library unless explicitly requested.
- Do not introduce code generation, Freezed-style patterns, or schema generators unless explicitly requested.
- Do not put API calls directly in presentational components when a service already exists.
- Do not hardcode locale, country, or API behavior that already belongs in routing, context, or service helpers.
- Do not create new UI primitives when an equivalent exists in `src/components/shared/`.
- Do not edit generated or framework-owned files unless the task requires it.

## Useful Entry Points

- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/[country]/layout.tsx`
- `src/app/[country]/[locale]/layout.tsx`
- `src/app/[country]/[locale]/page.tsx`
- `src/contexts/`
- `src/services/api/`
- `src/components/shared/`
- `src/i18n/routing.ts`
