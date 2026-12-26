<script setup lang="ts">
import type { NavLinkItem } from '~/components/AppNavbar.vue'

const route = useRoute()
const { currency } = useCurrency()
const { flightsEnabled, saasEnabled } = useFeatures()

const navLinks = computed<NavLinkItem[]>(() => {
  const links: NavLinkItem[] = [
    { to: '/', label: '🌴 Beranda', active: route.path === '/' }
  ]

  if (flightsEnabled.value) {
    links.push({ to: '/flights', label: '✈️ Tiket Pesawat', active: route.path.startsWith('/flights') })
  }

  links.push({ to: '/hotels', label: '🏨 Hotel & Resort', active: route.path.startsWith('/hotels') })

  if (saasEnabled.value) {
    links.push(
      { to: '/price-alerts', label: '📈 Price Alert', badge: 'PRO', active: route.path.startsWith('/price-alerts') },
      { to: '/ai-planner', label: '🤖 AI Itinerary', active: route.path.startsWith('/ai-planner') },
      { to: '/pricing', label: '💎 SaaS & API', active: route.path.startsWith('/pricing') }
    )
  }

  return links
})
</script>

<template>
  <div class="min-h-screen bg-sand text-navy font-sans antialiased flex flex-col">
    <!-- Top Promo Status Bar -->
    <TopPromoBar pill-text="✨ DIRECT BOOKING">
      Pesan hotel &amp; villa pilihan dengan <strong>harga jujur tanpa biaya tersembunyi</strong> &amp; konfirmasi instan!
      <template #utils>
        <select
          v-model="currency"
          aria-label="Pilih Mata Uang"
          class="bg-white/10 text-white border border-white/25 rounded-md px-2 py-0.5 text-xs font-bold cursor-pointer"
        >
          <option value="IDR" class="text-navy">🇮🇩 IDR (Rp)</option>
          <option value="USD" class="text-navy">🇺🇸 USD ($)</option>
          <option value="SGD" class="text-navy">🇸🇬 SGD (S$)</option>
          <option value="MYR" class="text-navy">🇲🇾 MYR (RM)</option>
        </select>
      </template>
    </TopPromoBar>

    <!-- Sticky Navigation Header -->
    <AppNavbar brand-name="MadTravel" :links="navLinks" />

    <!-- Page Content -->
    <div class="flex-1">
      <slot />
    </div>

    <!-- Global Toast Container -->
    <ToastContainer />

    <!-- Footer -->
    <AppFooter />
  </div>
</template>
