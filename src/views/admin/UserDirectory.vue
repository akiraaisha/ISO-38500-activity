<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { mockApi } from '../../mock/api'
import { orgLeaves } from '../../mock/generators'
import type { User, Role, TreeNode } from '../../types'
import StatusBadge from '../../components/StatusBadge.vue'

const users = ref<User[]>([])
const roles = ref<Role[]>([])
const orgTree = ref<TreeNode[]>([])
const orgLeavesList = ref<{ id: string; path: string }[]>([])
const total = ref(0)
const loading = ref(true)
const page = ref(1)
const pageSize = ref(20)

// Filters
const search = ref('')
const roleFilter = ref('')
const statusFilter = ref('')

// Assign drawer
const drawerOpen = ref(false)
const editingUser = ref<User | null>(null)
const pickedRoles = ref<string[]>([])
const orgNodeId = ref('')
const userStatus = ref<'Active' | 'Inactive'>('Active')
const saving = ref(false)
const toast = ref('')

async function fetchUsers() {
  loading.value = true
  const res = await mockApi.getUsers({
    search: search.value || undefined,
    role: roleFilter.value || undefined,
    status: statusFilter.value || undefined,
    page: page.value,
    size: pageSize.value,
  })
  users.value = res.items
  total.value = res.total
  loading.value = false
}

onMounted(async () => {
  roles.value = await mockApi.getRoles()
  orgTree.value = await mockApi.getOrgTree()
  orgLeavesList.value = orgLeaves(orgTree.value)
  await fetchUsers()
})

watch([search, roleFilter, statusFilter], () => { page.value = 1; fetchUsers() })

function openAssign(user: User) {
  editingUser.value = user
  pickedRoles.value = [...user.roles]
  orgNodeId.value = user.orgNodeId || ''
  userStatus.value = user.status
  drawerOpen.value = true
}

async function saveUser() {
  if (!editingUser.value) return
  saving.value = true
  await mockApi.updateUser(editingUser.value.id, {
    roleIds: pickedRoles.value,
    orgNodeId: orgNodeId.value,
    status: userStatus.value,
  })
  saving.value = false
  drawerOpen.value = false
  toast.value = `Updated ${editingUser.value.name} — audit entry created`
  setTimeout(() => toast.value = '', 3000)
  await fetchUsers()
}

function getRoleName(id: string): string {
  return roles.value.find(r => r.id === id)?.name || id
}

function getOrgPath(nodeId: string | undefined): string {
  if (!nodeId) return '—'
  return orgLeavesList.value.find(l => l.id === nodeId)?.path || nodeId
}


</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-bold text-base">User Management</h1>
        <p class="text-sm text-muted">Manage users, assign roles, and map to organizational structure</p>
      </div>
      <button class="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700">
        + New User
      </button>
    </div>

    <!-- Filters -->
    <form role="search" class="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm"
      @submit.prevent="fetchUsers">
      <label class="flex flex-col text-xs text-muted">
        Search
        <input type="text" v-model="search" placeholder="Name or email…"
          class="mt-1 w-56 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" />
      </label>
      <label class="flex flex-col text-xs text-muted">
        Role
        <select v-model="roleFilter"
          class="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
          <option value="">All</option>
          <option v-for="r in roles" :key="r.id" :value="r.id">{{ r.name }}</option>
        </select>
      </label>
      <label class="flex flex-col text-xs text-muted">
        Status
        <select v-model="statusFilter"
          class="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
          <option value="">All</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
      </label>
      <button type="submit" :disabled="loading"
        class="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50">Apply</button>
      <button type="button"
        class="rounded-lg border border-border px-3 py-1.5 text-sm"
        @click="search = ''; roleFilter = ''; statusFilter = ''">Reset</button>
    </form>

    <!-- Table -->
    <div class="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div role="region" aria-label="User directory" :aria-busy="loading">
        <div class="overflow-x-auto">
          <table role="grid" class="w-full border-collapse text-sm">
            <thead class="bg-slate-50 text-left text-xs uppercase text-muted">
              <tr role="row">
                <th role="columnheader" class="px-3 py-2">Name</th>
                <th role="columnheader" class="px-3 py-2">Email</th>
                <th role="columnheader" class="px-3 py-2">Role(s)</th>
                <th role="columnheader" class="px-3 py-2">Org Node</th>
                <th role="columnheader" class="px-3 py-2">Status</th>
                <th role="columnheader" class="px-3 py-2">Last Login</th>
                <th role="columnheader" class="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              <tr v-if="loading" v-for="i in 8" :key="i" role="row">
                <td colspan="7" class="h-10 animate-pulse bg-slate-100" />
              </tr>
              <tr v-for="u in users" v-else :key="u.id" role="row" tabindex="0"
                class="border-b border-border hover:bg-accent-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                @keydown.enter="openAssign(u)">
                <td class="px-3 py-2 font-medium text-slate-800">{{ u.name }}</td>
                <td class="px-3 py-2 text-muted">{{ u.email }}</td>
                <td class="px-3 py-2">
                  <span v-for="r in u.roles" :key="r"
                    class="mr-1 inline-flex items-center rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
                    {{ getRoleName(r) }}
                  </span>
                </td>
                <td class="px-3 py-2 text-muted">{{ getOrgPath(u.orgNodeId) }}</td>
                <td class="px-3 py-2"><StatusBadge :status="u.status === 'Active' ? 'Active' : 'Lapsed'" /></td>
                <td class="px-3 py-2 text-muted">{{ new Date(u.lastLogin).toLocaleDateString() }}</td>
                <td class="px-3 py-2">
                  <button class="text-accent underline" @click="openAssign(u)">Assign</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="total" class="mt-3 flex items-center justify-between text-sm text-muted">
          <span>{{ total }} total</span>
          <div class="flex gap-2">
            <button :disabled="page <= 1" class="rounded border border-border px-3 py-1 disabled:opacity-50"
              @click="page--; fetchUsers()">Prev</button>
            <span class="px-2 py-1">Page {{ page }} of {{ Math.ceil(total / pageSize) }}</span>
            <button :disabled="page >= Math.ceil(total / pageSize)"
              class="rounded border border-border px-3 py-1 disabled:opacity-50" @click="page++; fetchUsers()">Next</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Assign Drawer -->
    <Teleport to="body">
      <div v-if="drawerOpen" class="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true"
        aria-labelledby="uad-title" @keydown.esc="drawerOpen = false" tabindex="-1">
        <div class="absolute inset-0 bg-base/40" @click="drawerOpen = false" aria-hidden="true" />
        <aside class="relative h-full w-full max-w-md overflow-y-auto border-l border-border bg-surface p-6 shadow-xl">
          <header class="mb-4 flex items-center justify-between">
            <h2 id="uad-title" class="text-sm font-semibold text-base">Assign — {{ editingUser?.name }}</h2>
            <button @click="drawerOpen = false" aria-label="Close" class="rounded p-1 text-muted hover:bg-slate-100">✕</button>
          </header>

          <fieldset class="space-y-2">
            <legend class="mb-1 text-sm font-medium text-slate-700">Roles</legend>
            <label v-for="r in roles" :key="r.id" class="flex items-center gap-2 text-sm">
              <input type="checkbox" :value="r.id" v-model="pickedRoles" :aria-label="`Assign ${r.name}`"
                class="h-4 w-4 rounded border-slate-300 accent-accent" />
              <span>{{ r.name }}</span>
              <span class="text-xs text-muted">— {{ r.description }}</span>
            </label>
          </fieldset>

          <label class="mt-4 block text-sm">
            <span class="mb-1 block font-medium text-slate-700">Organizational node</span>
            <select v-model="orgNodeId" class="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">— Select —</option>
              <option v-for="l in orgLeavesList" :key="l.id" :value="l.id">{{ l.path }}</option>
            </select>
          </label>

          <fieldset class="mt-4">
            <legend class="text-sm font-medium text-slate-700">Status</legend>
            <label class="mr-4 text-sm"><input type="radio" v-model="userStatus" value="Active" class="mr-1" /> Active</label>
            <label class="text-sm"><input type="radio" v-model="userStatus" value="Inactive" class="mr-1" /> Inactive</label>
          </fieldset>

          <p v-if="pickedRoles.includes('role-admin')"
            class="mt-4 rounded-lg bg-warn/10 p-2 text-sm text-warn">
            ⚠ Granting the Admin role requires step-up re-authentication in production.
          </p>

          <footer class="mt-6 flex justify-end gap-2">
            <button class="rounded-lg border border-border px-4 py-2 text-sm" @click="drawerOpen = false">Cancel</button>
            <button :disabled="saving"
              class="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              @click="saveUser">
              {{ saving ? 'Saving…' : 'Save & Audit' }}
            </button>
          </footer>
        </aside>
      </div>
    </Teleport>

    <!-- Toast -->
    <div v-if="toast" role="status"
      class="fixed bottom-4 right-4 rounded-lg bg-base px-4 py-2 text-sm text-white shadow-lg">
      {{ toast }}
    </div>
  </div>
</template>
