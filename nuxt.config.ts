import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-08-17',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      titleTemplate: '%s | Paroki St. Yosafat',
      meta: [
        {
          name: 'description',
          content: 'Website resmi Paroki St. Yosafat: jadwal misa, warta, sakramen, kegiatan, dan informasi pelayanan umat.',
        },
      ],
    },
  },

  runtimeConfig: {
    public: {
      siteName: 'Paroki St. Yosafat',
      supabaseUrl: '',
      supabaseKey: '',
    },
  },
})
