<script setup lang="ts">
export interface FooterColumn {
  title: string
  links: Array<{ label: string; to: string }>
}

interface Props {
  brandName?: string
  brandDescription?: string
  copyright?: string
  columns?: FooterColumn[]
}

withDefaults(defineProps<Props>(), {
  brandName: 'MadTravel',
  brandDescription: 'Platform SaaS Travel Metasearch generasi baru. Bandingkan tiket pesawat, hotel, dan paket liburan dari 120+ OTA.',
  copyright: '© 2026 PT MadTravel Teknologi Nusantara. Seluruh hak cipta dilindungi.',
  columns: () => [
    {
      title: 'Mesin Metasearch',
      links: [
        { label: 'Bandingkan Tiket Pesawat', to: '/flights' },
        { label: 'Perbandingan Harga Hotel', to: '/hotels' },
        { label: 'Kalender Harga Termurah', to: '/price-alerts' },
        { label: 'AI Smart Trip Planner', to: '/ai-planner' }
      ]
    },
    {
      title: 'Fitur SaaS & B2B',
      links: [
        { label: 'WhatsApp & Telegram Fare Alert', to: '/price-alerts' },
        { label: 'Langganan Nomad Pro', to: '/pricing' },
        { label: 'White-Label Widget', to: '/pricing#b2b-widget' },
        { label: 'Status Peluncuran 2.0', to: '/coming-soon' }
      ]
    },
    {
      title: 'Partner OTA',
      links: [
        { label: 'Traveloka & Tiket.com', to: '/flights' },
        { label: 'Agoda & Booking.com', to: '/hotels' },
        { label: 'Trip.com & Garuda Indonesia', to: '/flights' }
      ]
    }
  ]
})
</script>

<template>
  <footer class="bg-navy text-white pt-16 pb-8 border-t-4 border-border-bold mt-20">
    <div class="container mx-auto px-4">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-8 pb-12 border-b border-white/10">
        <!-- Brand / Intro Column -->
        <div>
          <slot name="brand">
            <div class="flex items-center gap-2.5 font-display text-2xl font-bold text-white mb-3">
              <div class="w-9 h-9 rounded-[12px] bg-coral text-white flex items-center justify-center border-2 border-white/20 shadow-pop-sm -rotate-[4deg]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
                </svg>
              </div>
              <span>{{ brandName }}</span>
            </div>
            <p class="text-slate-300 text-sm mb-5 leading-relaxed max-w-xs">
              {{ brandDescription }}
            </p>
            <div class="flex items-center gap-2 flex-wrap">
              <AppBadge variant="lime">
                🔒 SSL Encrypted
              </AppBadge>
              <AppBadge variant="sky">
                ⚡ 99.98% Uptime API
              </AppBadge>
            </div>
          </slot>
        </div>

        <!-- Dynamic Link Columns -->
        <div v-for="col in columns" :key="col.title">
          <h4 class="font-display font-bold text-base text-sky-hover mb-4">
            {{ col.title }}
          </h4>
          <div class="flex flex-col gap-2.5 text-sm text-slate-300">
            <NuxtLink
              v-for="link in col.links"
              :key="link.label"
              :to="link.to"
              class="hover:text-sky-hover hover:translate-x-1 transition-all"
            >
              {{ link.label }}
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Footer Bottom -->
      <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div>
          <slot name="copyright">
            {{ copyright }}
          </slot>
        </div>
        <div class="flex gap-4">
          <slot name="legal">
            <NuxtLink to="/pricing" class="hover:text-white transition-colors">
              Syarat & Ketentuan
            </NuxtLink>
            <NuxtLink to="/pricing" class="hover:text-white transition-colors">
              Kebijakan Privasi
            </NuxtLink>
          </slot>
        </div>
      </div>
    </div>
  </footer>
</template>
