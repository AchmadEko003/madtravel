<script setup lang="ts">
const route = useRoute()
const { currency } = useCurrency()

const navLinks = computed(() => [
  { to: '/', label: '🌴 Beranda', active: route.path === '/' },
  { to: '/flights', label: '✈️ Tiket Pesawat', active: route.path.startsWith('/flights') },
  { to: '/hotels', label: '🏨 Hotel & Resort', active: route.path.startsWith('/hotels') },
  { to: '/price-alerts', label: '📈 Price Alert', badge: 'PRO', active: route.path.startsWith('/price-alerts') },
  { to: '/ai-planner', label: '🤖 AI Itinerary', active: route.path.startsWith('/ai-planner') },
  { to: '/pricing', label: '💎 SaaS & API', active: route.path.startsWith('/pricing') }
])
</script>

<template>
  <div class="min-h-screen bg-sand text-navy font-sans antialiased flex flex-col">
    <!-- Top Promo / SaaS Status Bar -->
    <TopPromoBar pill-text="🔥 FITUR BARU">
      Pantau harga tiket & hotel dari <strong>120+ OTA & Maskapai</strong> sekaligus — Hemat rata-rata <strong>24%</strong> per perjalanan!
      <template #utils>
        <NuxtLink to="/price-alerts" class="text-sky-hover font-bold hover:underline">
          🔔 2 Alert Harga Turun!
        </NuxtLink>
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
    <AppNavbar brand-name="MadTravel" brand-tag="METASEARCH+" :links="navLinks" />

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
