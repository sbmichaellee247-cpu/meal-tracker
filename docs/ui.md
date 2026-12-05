# UI Coding Standards

These standards apply to all UI code throughout this entire project.

## The Rule

**Only shadcn/ui components may be used for the UI. Absolutely no custom UI components may be created.**

Every piece of UI (buttons, inputs, forms, dialogs, cards, tables, menus, navigation, alerts, etc.) must be built from shadcn/ui components.

## Do

- Use shadcn/ui components for every UI element. Catalog: https://ui.shadcn.com/docs/components
- Install missing components with the CLI: `npx shadcn@latest add <component>`
- Import them from `@/components/ui/...`
- Compose multiple shadcn/ui components directly in pages (`src/app/`) when a layout needs more than one.
- Use shadcn/ui props and variants (`variant`, `size`, etc.) to change appearance.
- Use Tailwind utility classes only for layout and spacing around shadcn/ui components (e.g. `flex`, `gap-4`, `p-6`).

## Don't

- Don't create custom UI components, including wrappers, re-implementations, or renamed copies of shadcn/ui components (no `MyButton`, `CustomCard`, `Modal`, etc.).
- Don't add other component libraries (MUI, Chakra, Headless UI, direct Radix usage, etc.).
- Don't hand-edit files in `src/components/ui/`. Change them only through the shadcn CLI.
- Don't hardcode colors. Use the theme's CSS variables and shadcn/ui variants.
- Don't build a UI element out of raw HTML and Tailwind when a shadcn/ui component exists for it.

## If shadcn/ui Has No Matching Component

Compose existing shadcn/ui components together in the page or feature code. Do not build a new component.

## Review Checklist

- [ ] Every UI element comes from `@/components/ui/*`
- [ ] No new custom UI component files were added
- [ ] No non-shadcn component libraries were introduced
- [ ] Tailwind is used only for layout and spacing
