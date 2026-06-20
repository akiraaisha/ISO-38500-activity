<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { currentUser, currentRoles, logout } = useAuth()

const sidebarOpen = ref(false)
const userMenuOpen = ref(false)

const userName = computed(() => currentUser.value?.name || 'Unknown')
const userEmail = computed(() => currentUser.value?.email || '')
const userInitials = computed(() => {
  const name = userName.value
  const parts = name.split(' ')
  return (parts[0]?.[0] || '') + (parts[1]?.[0] || '')
})

/** True when the user has the role-admin role */
const isAdmin = computed(() => currentRoles.value.some(r => r.id === 'role-admin'))

function handleLogout() {
  logout()
  router.push('/login')
}

interface NavItem {
  to: string
  label: string
  icon?: string
  /** Only show when this predicate is true */
  show?: () => boolean
}
interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups = computed<NavGroup[]>(() => [
  {
    label: 'Governance',
    items: [{ to: '/governance', label: 'Dashboard', icon: '📊' }],
  },
  {
    label: 'Claims',
    items: [
      { to: '/claims/queue', label: 'Queue', icon: '📋' },
      { to: '/claims/decisions', label: 'Approval Workflow', icon: '✓' },
    ],
  },
  {
    label: 'Members',
    items: [
      { to: '/members/enroll', label: 'Enroll', icon: '➕' },
      { to: '/members', label: 'Directory', icon: '👤' },
    ],
  },
  {
    label: 'Providers',
    items: [
      { to: '/providers/portal', label: 'Portal', icon: '🏥' },
      { to: '/providers', label: 'Directory', icon: '📑' },
    ],
  },
  {
    label: 'Audit',
    items: [{ to: '/audit/logs', label: 'Logs', icon: '📜' }],
  },
  {
    label: 'Admin',
    items: [
      { to: '/admin/roles', label: 'Roles', icon: '🔑', show: () => isAdmin.value },
      { to: '/admin/users', label: 'Users', icon: '👥', show: () => isAdmin.value },
      { to: '/admin/org', label: 'Org Structure', icon: '🗂️', show: () => isAdmin.value },
    ],
  },
])

/** Filter out groups whose items are all hidden, and items that are hidden */
const visibleGroups = computed(() =>
  navGroups.value
    .map(g => ({ ...g, items: g.items.filter(i => !i.show || i.show()) }))
    .filter(g => g.items.length > 0),
)
</script>

<template>
  <div class="flex min-h-screen bg-slate-50">
    <!-- Sidebar overlay (mobile) -->
    <div v-if="sidebarOpen" class="fixed inset-0 z-30 bg-black/40 md:hidden" @click="sidebarOpen = false" />

    <!-- Sidebar -->
    <aside
      class="fixed z-40 flex h-full w-64 transform flex-col border-r border-border bg-surface transition-transform md:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="flex h-14 items-center gap-2 border-b border-border px-4">
        <span class="h-8 w-8 rounded-lg bg-accent flex items-center justify-center text-white font-bold text-sm">E</span>
        <div class="flex flex-col leading-tight">
          <span class="font-semibold text-base">E-Health Gov</span>
          <span class="text-[10px] font-medium uppercase tracking-wide text-muted">ISO 38500 · Governance</span>
        </div>
      </div>
      <nav class="flex-1 overflow-y-auto p-3" aria-label="Main navigation">
        <div v-for="group in visibleGroups" :key="group.label" class="mb-4 last:mb-0">
          <p class="px-2 text-[11px] font-semibold uppercase tracking-wide text-muted">{{ group.label }}</p>
          <!-- vertical stub connecting label to the item line -->
          <div class="ml-2 h-2 w-px bg-slate-200" aria-hidden="true" />
          <div class="mt-0">
            <div v-for="(item, idx) in group.items" :key="item.to" class="flex">
              <!-- connector column: vertical line + centered bullet -->
              <div class="flex w-4 flex-col items-center self-stretch">
                <div class="w-px flex-1 bg-slate-200" />
                <span class="h-2 w-2 shrink-0 rounded-full border border-slate-300 bg-surface" aria-hidden="true" />
                <div class="w-px bg-slate-200" :class="idx === group.items.length - 1 ? 'h-0' : 'flex-1'" />
              </div>
              <RouterLink
                :to="item.to"
                class="flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-700 transition hover:bg-accent-soft hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                active-class="bg-accent-soft font-medium text-accent"
                @click="sidebarOpen = false"
              >
                <span v-if="item.icon" class="text-xs opacity-70" aria-hidden="true">{{ item.icon }}</span>
                {{ item.label }}
              </RouterLink>
            </div>
          </div>
        </div>
      </nav>
      <div class="mt-auto border-t border-border px-4 py-3">
        <div class="flex items-center gap-2 text-[11px] text-muted">
          <span class="inline-flex h-5 items-center rounded bg-emerald-50 px-1.5 text-[10px] font-semibold text-emerald-700">ISO 38500</span>
          <span>Aligned governance framework</span>
        </div>
      </div>
    </aside>

    <!-- Main content -->
    <div class="flex-1 md:ml-64">
      <header class="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-surface px-4 shadow-sm">
        <button class="md:hidden text-base" @click="sidebarOpen = true" aria-label="Open menu">≡</button>
        <h1 class="text-sm font-semibold text-base">{{ $route.meta.title || 'E-Health' }}</h1>
        <div class="ml-auto flex items-center gap-3">
          <div class="relative">
            <button
              class="flex items-center gap-2 rounded-lg px-2 py-1 text-sm transition hover:bg-slate-100"
              @click="userMenuOpen = !userMenuOpen"
              :aria-expanded="userMenuOpen"
              aria-label="User menu"
            >
              <span class="hidden text-xs text-muted sm:inline">{{ userEmail }}</span>
              <span class="h-8 w-8 rounded-full bg-accent-soft flex items-center justify-center text-xs font-medium text-accent">{{ userInitials }}</span>
            </button>
            <div
              v-if="userMenuOpen"
              class="absolute right-0 top-12 z-30 w-56 rounded-lg border border-border bg-surface py-2 shadow-lg"
              @click="userMenuOpen = false"
            >
              <div class="border-b border-border px-4 py-2">
                <p class="text-sm font-medium text-base">{{ userName }}</p>
                <p class="text-xs text-muted">{{ userEmail }}</p>
              </div>
              <button
                class="w-full px-4 py-2 text-left text-sm text-danger transition hover:bg-danger/10"
                @click="handleLogout"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>
      <main class="p-4 md:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
