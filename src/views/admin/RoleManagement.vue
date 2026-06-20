<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { mockApi } from '../../mock/api'
import type { Role, User } from '../../types'
import PermissionMatrix from '../../components/PermissionMatrix.vue'

const roles = ref<Role[]>([])
const users = ref<User[]>([])
const selectedRole = ref<Role | null>(null)
const showAssign = ref(false)
const showNewRole = ref(false)
const toast = ref('')
const newRoleName = ref('')
const newRoleDesc = ref('')

const assignedUsers = computed(() =>
  selectedRole.value ? users.value.filter(u => u.roles.includes(selectedRole.value!.id)) : []
)

onMounted(async () => {
  roles.value = await mockApi.getRoles()
  users.value = (await mockApi.getUsers({ page: 1, size: 200 })).items
  selectedRole.value = roles.value[0] || null
})

function select(id: string) {
  selectedRole.value = roles.value.find(r => r.id === id) || null
}

async function save(roleId: string, perms: Record<string, string[]>) {
  await mockApi.updateRolePermissions(roleId, perms)
  const role = roles.value.find(r => r.id === roleId)
  if (role) role.permissions = perms
  toast.value = 'Permissions updated — audit entry created'
  setTimeout(() => toast.value = '', 3000)
}

async function createRole() {
  if (!newRoleName.value.trim()) return
  const role = await mockApi.createRole(newRoleName.value, newRoleDesc.value)
  roles.value.push(role)
  selectedRole.value = role
  newRoleName.value = ''
  newRoleDesc.value = ''
  showNewRole.value = false
  toast.value = `Role "${role.name}" created — audit entry created`
  setTimeout(() => toast.value = '', 3000)
}

async function deleteRole(roleId: string) {
  if (!confirm('Delete this custom role? System roles cannot be deleted.')) return
  await mockApi.deleteRole(roleId)
  const i = roles.value.findIndex(r => r.id === roleId)
  if (i >= 0) roles.value.splice(i, 1)
  if (selectedRole.value?.id === roleId) selectedRole.value = roles.value[0] || null
  toast.value = 'Role deleted — audit entry created'
  setTimeout(() => toast.value = '', 3000)
}

function handleAssign(userId: string, roleIds: string[]) {
  mockApi.updateUser(userId, { roleIds }).then(() => {
    const u = users.value.find(x => x.id === userId)
    if (u) { u.roles = roleIds; u.roleNames = roleIds.map(id => roles.value.find(r => r.id === id)?.name || id) }
    showAssign.value = false
    toast.value = 'Role assigned — audit entry created'
    setTimeout(() => toast.value = '', 3000)
  })
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-bold text-base">Role Management</h1>
        <p class="text-sm text-muted">Define roles and toggle fine-grained permissions</p>
      </div>
      <div class="flex gap-2">
        <button class="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-slate-50"
          @click="showAssign = true">
          Assign Role
        </button>
        <button class="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          @click="showNewRole = true">
          + New Role
        </button>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <!-- Role list -->
      <div class="space-y-2">
        <h3 class="text-sm font-semibold text-base">Roles</h3>
        <ul role="listbox" aria-label="Role list" class="space-y-2">
          <li v-for="r in roles" :key="r.id" role="option" :aria-selected="r.id === selectedRole?.id" tabindex="0"
            class="cursor-pointer rounded-xl border p-3 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            :class="r.id === selectedRole?.id ? 'border-accent bg-accent-soft' : 'border-border bg-surface hover:bg-slate-50'"
            @click="select(r.id)" @keydown.enter="select(r.id)">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-sm font-medium text-base">{{ r.name }}</p>
                <p class="text-xs text-muted">{{ r.description }}</p>
              </div>
              <span v-if="r.system" class="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-muted">System</span>
            </div>
            <div class="mt-1 flex items-center justify-between">
              <p class="text-xs text-muted">{{ r.userCount }} users</p>
              <button v-if="!r.system" class="text-xs text-danger underline" @click.stop="deleteRole(r.id)">Delete</button>
            </div>
          </li>
        </ul>
      </div>

      <!-- Permission Matrix -->
      <div class="lg:col-span-2">
        <PermissionMatrix :role="selectedRole" @save="save" />
      </div>
    </div>

    <!-- Assigned users -->
    <div v-if="selectedRole" class="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <h3 class="mb-2 text-sm font-semibold text-base">Assigned users ({{ assignedUsers.length }})</h3>
      <div class="flex flex-wrap gap-2">
        <span v-for="u in assignedUsers" :key="u.id"
          class="rounded-full border border-border px-3 py-1 text-xs text-slate-700">
          {{ u.name }} <span class="text-muted">({{ u.email }})</span>
        </span>
        <span v-if="assignedUsers.length === 0" class="text-sm text-muted">No users assigned to this role.</span>
      </div>
    </div>

    <!-- Assign Dialog -->
    <UserAssignDialog :users="users" :roles="roles" :open="showAssign"
      @close="showAssign = false" @assign="handleAssign" />

    <!-- New Role Modal -->
    <Teleport to="body">
      <div v-if="showNewRole" class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog" aria-modal="true" aria-labelledby="nr-title" @keydown.esc="showNewRole = false" tabindex="-1">
        <div class="absolute inset-0 bg-base/40" @click="showNewRole = false" aria-hidden="true" />
        <div class="relative w-full max-w-md rounded-xl bg-surface p-6 shadow-xl">
          <header class="mb-4 flex items-center justify-between">
            <h2 id="nr-title" class="text-sm font-semibold text-base">New Role</h2>
            <button @click="showNewRole = false" aria-label="Close" class="text-muted hover:text-base">✕</button>
          </header>
          <div class="space-y-3">
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-slate-700">Role name</span>
              <input type="text" v-model="newRoleName" placeholder="e.g. Review Officer"
                class="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" />
            </label>
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-slate-700">Description</span>
              <input type="text" v-model="newRoleDesc" placeholder="Brief description"
                class="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" />
            </label>
          </div>
          <footer class="mt-6 flex justify-end gap-2">
            <button class="rounded-lg border border-border px-4 py-2 text-sm" @click="showNewRole = false">Cancel</button>
            <button class="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white" @click="createRole">Create</button>
          </footer>
        </div>
      </div>
    </Teleport>

    <!-- Toast -->
    <div v-if="toast" role="status"
      class="fixed bottom-4 right-4 rounded-lg bg-base px-4 py-2 text-sm text-white shadow-lg">
      {{ toast }}
    </div>
  </div>
</template>
