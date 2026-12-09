# Base UI layer

Nuxt automatically discovers this local layer. It shares the visual foundation
between the application layout, pages, and components. It has no routes, chat
state, environment variables, or dependency on the root app.

- **Component:** use `<BaseGlyph name="chat" />` without an import. The `name`
  prop is typed; label the surrounding control when the icon is used alone.
- **Style entries:** the layer registers `app/assets/css/main.css` (Tailwind and
  Nuxt UI), then `app/assets/scss/main.scss` (base rules, themes, components).
  Do not register either entry again in the consuming app.
- **Customization:** adjust both `app/assets/scss/themes/_light.scss` and
  `_dark.scss` to change `--app-canvas-background`, used by the default layout.
  Keep page-specific artwork and chat behavior in the consuming app.
- **Dependencies:** uses the workspace's Nuxt 4, Nuxt UI, Tailwind CSS and Sass.
  The root app can override layer defaults through Nuxt's normal precedence.
- **Verification:** from the repository root run `pnpm lint`, `pnpm typecheck`,
  `pnpm test`, and `pnpm build`.
