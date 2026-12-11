export default defineNuxtConfig({
  runtimeConfig: {
    deepinfraApiKey: 'process.env.DEPINFINFRA_API_KEY',
    deepinfraModel: 'process.env.DEPINFINFRA_MODEL',
    orbitDailyMicroUsd: Number(process.env.NUXT_ORBIT_DAILY_MICRO_USD) || 0,
    orbitMaxMicroUsdPerToken: Number(process.env.NUXT_ORBIT_MAX_MICRO_USD_PER_TOKEN) || 0,
  },
})
