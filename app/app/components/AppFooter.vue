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
  <footer class="bg-navy text-white pt-16 pb-8 border-t-2 border-border-bold mt-12">
    <div class="container mx-auto px-4">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-12 border-b border-white/10">
        <!-- Brand / Intro Column -->
        <div>
          <slot name="brand">
            <div class="flex items-center gap-2 font-display text-2xl font-bold text-white mb-3">
              <span class="text-xl">✈️</span>
              <span>{{ brandName }}</span>
            </div>
            <p class="text-slate-300 text-sm mb-5 leading-relaxed max-w-xs">
              {{ brandDescription }}
            </p>
            <div class="flex items-center gap-2 flex-wrap">
              <AppBadge variant="lime">
                🔒 SSL Encrypted
              </AppBadge>
              <AppBadge variant="sunny">
                ⚡ 99.98% Uptime API
              </AppBadge>
            </div>
          </slot>
        </div>

        <!-- Dynamic Link Columns -->
        <div v-for="col in columns" :key="col.title">
          <h4 class="font-display font-bold text-base text-white mb-4">
            {{ col.title }}
          </h4>
          <div class="flex flex-col gap-2.5 text-sm text-slate-300">
            <NuxtLink
              v-for="link in col.links"
              :key="link.label"
              :to="link.to"
              class="hover:text-sunny transition-colors"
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
