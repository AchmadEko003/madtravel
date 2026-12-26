// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/i18n', '@nuxtjs/sitemap'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      features: {
        flights: false,
        saas: false
      }
    }
  },
  sitemap: {
    exclude: ['/flights']
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true }
})
