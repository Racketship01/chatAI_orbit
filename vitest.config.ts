import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    environment: 'nuxt',
    // No component tests exist yet; the suite passes until the first one is added.
    passWithNoTests: true,
  },
})
