<script setup lang="ts">
import type { Role } from '../types'

defineProps<{ roles: Role[]; selectedId?: string }>()
const emit = defineEmits<{ (e: 'select', id: string): void; (e: 'new'): void }>()
</script>

<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold text-base">Roles</h3>
      <button class="rounded border border-border px-2 py-1 text-xs" @click="emit('new')">+ New</button>
    </div>
    <ul role="listbox" aria-label="Role list" class="space-y-2">
      <li v-for="r in roles" :key="r.id" role="option" :aria-selected="r.id === selectedId" tabindex="0"
          class="cursor-pointer rounded-lg border p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          :class="r.id === selectedId ? 'border-accent bg-accent-soft' : 'border-border bg-surface'"
          @click="emit('select', r.id)" @keydown.enter="emit('select', r.id)">
        <div class="flex items-start justify-between">
          <div>
            <p class="text-sm font-medium text-base">{{ r.name }}</p>
            <p class="text-xs text-muted">{{ r.description }}</p>
          </div>
          <span v-if="r.system" class="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-muted">System</span>
        </div>
        <p class="mt-1 text-xs text-muted">{{ r.userCount }} users</p>
      </li>
    </ul>
  </div>
</template>
