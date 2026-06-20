<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { User, Role } from '../types'

const props = defineProps<{ users: User[]; roles: Role[]; open: boolean }>()
const emit = defineEmits<{ (e: 'assign', userId: string, roleIds: string[]): void; (e: 'close'): void }>()

const search = ref('')
const selectedUserId = ref<string | null>(null)
const pickedRoles = ref<string[]>([])

const filtered = computed(() => props.users.filter(u => u.name.toLowerCase().includes(search.value.toLowerCase())))

const selectedUser = computed(() => props.users.find(u => u.id === selectedUserId.value))

watch(() => props.open, (o) => { if (!o) { selectedUserId.value = null; pickedRoles.value = [] } })
watch(selectedUserId, () => { pickedRoles.value = selectedUser.value ? [...selectedUser.value.roles] : [] })
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="uad-h" @keydown.esc="emit('close')" tabindex="-1">
      <div class="absolute inset-0 bg-base/40" @click="emit('close')" aria-hidden="true" />
      <div class="relative max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-surface shadow-xl">
        <header class="flex items-center justify-between border-b border-border p-4">
          <h2 id="uad-h" class="text-sm font-semibold text-base">Assign Role to User</h2>
          <button class="rounded p-1 text-muted hover:bg-slate-100" aria-label="Close" @click="emit('close')">✕</button>
        </header>
        <div class="grid gap-4 p-4 md:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm">Search user
              <input type="text" v-model="search" placeholder="Name…" class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
            </label>
            <ul role="listbox" aria-label="Users" class="mt-2 max-h-60 space-y-1 overflow-y-auto">
              <li v-for="u in filtered" :key="u.id" role="option" :aria-selected="u.id === selectedUserId" tabindex="0"
                  class="cursor-pointer rounded p-2 text-sm" :class="u.id === selectedUserId ? 'bg-accent-soft' : 'hover:bg-slate-50'"
                  @click="selectedUserId = u.id" @keydown.enter="selectedUserId = u.id">
                {{ u.name }} <span class="text-xs text-muted">({{ u.email }})</span>
              </li>
            </ul>
          </div>
          <div>
            <p class="mb-2 text-sm font-medium">Roles for {{ selectedUser?.name || '—' }}</p>
            <fieldset class="space-y-2">
              <label v-for="r in roles" :key="r.id" class="flex items-center gap-2 text-sm">
                <input type="checkbox" :value="r.id" v-model="pickedRoles" :disabled="!selectedUserId" />
                {{ r.name }}
              </label>
            </fieldset>
          </div>
        </div>
        <footer class="flex justify-end gap-2 border-t border-border p-4">
          <button class="rounded border border-border px-4 py-2 text-sm" @click="emit('close')">Cancel</button>
          <button class="rounded bg-accent px-4 py-2 text-sm text-white" :disabled="!selectedUserId" @click="emit('assign', selectedUserId!, pickedRoles)">Assign</button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>
