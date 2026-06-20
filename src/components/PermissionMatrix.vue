<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { Role } from '../types'

const props = defineProps<{ role: Role | null }>()
const emit = defineEmits<{ (e: 'save', roleId: string, permissions: Record<string, string[]>): void; (e: 'discard'): void }>()

const RESOURCES = ['Dashboard', 'Claims', 'Members', 'Providers', 'Audit', 'Governance', 'Admin']
const ACTIONS = ['View', 'Create', 'Approve', 'Deny', 'Export']

const matrix = ref<Record<string, string[]>>({})
const original = ref('')

watch(() => props.role, (r) => {
  if (r) {
    matrix.value = JSON.parse(JSON.stringify(r.permissions))
    original.value = JSON.stringify(matrix.value)
  }
}, { immediate: true })

const dirty = computed(() => JSON.stringify(matrix.value) !== original.value)

function toggle(resource: string, action: string) {
  if (!matrix.value[resource]) matrix.value[resource] = []
  const i = matrix.value[resource].indexOf(action)
  if (i >= 0) matrix.value[resource].splice(i, 1)
  else matrix.value[resource].push(action)
}

function has(resource: string, action: string) {
  return matrix.value[resource]?.includes(action) || false
}

function discard() {
  if (props.role) {
    matrix.value = JSON.parse(JSON.stringify(props.role.permissions))
    original.value = JSON.stringify(matrix.value)
  }
  emit('discard')
}

function save() {
  if (props.role) {
    emit('save', props.role.id, JSON.parse(JSON.stringify(matrix.value)))
    original.value = JSON.stringify(matrix.value)
  }
}
</script>

<template>
  <div v-if="role" role="region" aria-label="Permission matrix" class="rounded-xl border border-border bg-surface p-5 shadow-sm">
    <header class="mb-4 flex items-center justify-between">
      <div>
        <h3 class="text-sm font-semibold text-base">{{ role.name }} — Permissions</h3>
        <p class="mt-0.5 text-xs text-muted">{{ role.userCount }} users assigned</p>
      </div>
      <span v-if="role.system" class="rounded bg-slate-100 px-2 py-0.5 text-xs text-muted">System role</span>
    </header>

    <div class="overflow-x-auto">
      <table role="grid" class="w-full border-collapse text-sm" :aria-rowcount="RESOURCES.length + 1" :aria-colcount="ACTIONS.length + 1">
        <thead class="bg-slate-50 text-xs uppercase text-muted">
          <tr role="row">
            <th role="columnheader" class="px-3 py-2 text-left">Resource</th>
            <th v-for="a in ACTIONS" :key="a" role="columnheader" class="px-3 py-2 text-center">{{ a }}</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          <tr v-for="r in RESOURCES" :key="r" role="row" class="border-b border-border">
            <td role="gridcell" class="px-3 py-2 font-medium text-slate-700">{{ r }}</td>
            <td v-for="a in ACTIONS" :key="a" role="gridcell" class="px-3 py-2 text-center">
              <input
                type="checkbox"
                :checked="has(r, a)"
                :aria-label="`Allow ${a} on ${r}`"
                class="h-4 w-4 rounded border-slate-300 accent-accent"
                @change="toggle(r, a)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-if="dirty" class="mt-3 text-sm text-warn" aria-live="polite" role="status">● Unsaved changes</p>
    <div v-if="dirty" class="mt-2 flex gap-2">
      <button
        @click="save"
        class="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-white transition hover:bg-blue-700"
      >
        Save
      </button>
      <button
        @click="discard"
        class="rounded-lg border border-border px-3 py-1.5 text-sm transition hover:bg-slate-50"
      >
        Discard
      </button>
    </div>
  </div>
  <div v-else class="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted">
    Select a role to view its permissions
  </div>
</template>
