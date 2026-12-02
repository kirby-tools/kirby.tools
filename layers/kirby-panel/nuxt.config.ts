export default defineNuxtConfig({
  // The Mocks' types, auto-imported into the app only: `shared/types` would
  // reach the server too, which reads none of them.
  imports: {
    dirs: ['types'],
  },
  vue: {
    // Kirby's Panel components are written with the Options API, which Nuxt 5 compiles out by default.
    optionsApi: true,
    compilerOptions: {
      isCustomElement: (tag) => ['k-input-validator', 'k-validator'].includes(tag),
    },
  },
})
