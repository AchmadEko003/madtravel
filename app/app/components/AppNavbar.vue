<script setup lang="ts">
export interface NavLinkItem {
  to: string
  label: string
  badge?: string
  active?: boolean
}

interface Props {
  brandName?: string
  brandTag?: string
  brandTo?: string
  links?: NavLinkItem[]
}

const props = withDefaults(defineProps<Props>(), {
  brandName: 'MadTravel',
  brandTag: 'METASEARCH+',
  brandTo: '/',
  links: () => [
    { to: '/', label: '🌴 Beranda' },
    { to: '/flights', label: '✈️ Tiket Pesawat' },
    { to: '/hotels', label: '🏨 Hotel & Resort' },
    { to: '/price-alerts', label: '📈 Price Alert', badge: 'PRO' },
    { to: '/ai-planner', label: '🤖 AI Itinerary' },
    { to: '/pricing', label: '💎 SaaS & API' }
  ]
})

const isMobileOpen = ref(false)

function toggleMobileMenu() {
  isMobileOpen.value = !isMobileOpen.value
}
</script>

<template>
  <header class="sticky top-0 z-40 bg-sand/90 backdrop-blur-md border-b-2 border-border">
    <div class="container mx-auto px-4 py-3 flex items-center justify-between">
      <!-- Brand Logo -->
      <slot name="brand">
        <NuxtLink :to="brandTo" class="group flex items-center gap-2 font-display text-2xl font-bold text-navy select-none">
          <div class="w-[42px] h-[42px] rounded-[14px] bg-coral text-white flex items-center justify-center border-2 border-border-bold shadow-pop-sm -rotate-[4deg] group-hover:rotate-[6deg] group-hover:scale-[1.06] transition-transform duration-200 ease-bounce">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
            </svg>
          </div>
          <span>{{ brandName }}</span>
          <AppBadge v-if="brandTag" type="brand">
            {{ brandTag }}
          </AppBadge>
        </NuxtLink>
      </slot>

      <!-- Desktop Nav Links -->
      <nav class="hidden lg:flex items-center gap-1">
        <slot name="links">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="px-3.5 py-2 rounded-full font-bold text-[0.9rem] text-navy-slate hover:text-navy hover:bg-sand-alt transition-all flex items-center"
            :class="link.active ? 'bg-sky text-white border-2 border-border-bold shadow-pop-sm' : ''"
          >
            <span>{{ link.label }}</span>
            <AppBadge v-if="link.badge" type="nav">
              {{ link.badge }}
            </AppBadge>
          </NuxtLink>
        </slot>
      </nav>

      <!-- Nav Actions -->
      <div class="flex items-center gap-3">
        <slot name="actions">
          <AppButton to="/price-alerts" variant="outline" size="sm" class="hidden sm:inline-flex">
            🔔 Pantau Harga
          </AppButton>
          <AppButton to="/pricing" variant="primary" size="sm">
            Coba Pro Gratis
          </AppButton>
        </slot>

        <!-- Mobile Menu Toggle Button -->
        <button
          class="lg:hidden w-10 h-10 rounded-md border-2 border-border-bold shadow-pop-sm flex items-center justify-center font-bold text-lg text-navy hover:bg-sand-alt transition-all cursor-pointer"
          :aria-expanded="isMobileOpen"
          aria-label="Buka Menu"
          @click="toggleMobileMenu"
        >
          {{ isMobileOpen ? '✕' : '☰' }}
        </button>
      </div>
    </div>

    <!-- Mobile Nav Menu Drawer -->
    <div
      v-show="isMobileOpen"
      class="lg:hidden border-t-2 border-border-bold bg-white px-4 py-4 flex flex-col gap-2 shadow-hover"
    >
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="px-4 py-2.5 rounded-md font-bold text-sm text-navy hover:bg-sand-alt transition-all flex items-center justify-between"
        :class="link.active ? 'bg-sky text-white border-2 border-border-bold shadow-pop-sm' : ''"
        @click="isMobileOpen = false"
      >
        <span>{{ link.label }}</span>
        <AppBadge v-if="link.badge" type="nav">
          {{ link.badge }}
        </AppBadge>
      </NuxtLink>
    </div>
  </header>
</template>
