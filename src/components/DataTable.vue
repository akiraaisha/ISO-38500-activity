<script setup lang="ts">
import StatusBadge from './StatusBadge.vue'

defineProps<{
  items: any[]
  columns: { key: string; label: string; sortable?: boolean; align?: 'left' | 'right' }[]
  sort?: { key: string; dir: 'asc' | 'desc' }
  selection?: string[]
  page?: number
  pageSize?: number
  total?: number
  loading?: boolean
  statusKey?: string
}>()
const emit = defineEmits<{
  (e: 'sort', key: string): void
  (e: 'toggleSelect', id: string): void
  (e: 'toggleAll', ids: string[]): void
  (e: 'open', id: string): void
  (e: 'page', p: number): void
}>()
</script>

<template>
  <div role="region" aria-label="Data table" :aria-busy="loading">
    <div class="overflow-x-auto">
      <table role="grid" class="w-full border-collapse text-sm">
        <thead class="bg-slate-50 text-left text-xs uppercase text-muted">
          <tr role="row">
            <th v-if="selection" role="columnheader" class="px-2 py-2">
              <input type="checkbox" aria-label="Select all" @change="emit('toggleAll', items.map(i => i.id))" />
            </th>
            <th
              v-for="c in columns"
              :key="c.key"
              role="columnheader"
              class="px-3 py-2 cursor-pointer"
              :class="c.align === 'right' ? 'text-right' : 'text-left'"
              :aria-sort="sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'"
              @click="c.sortable && emit('sort', c.key)"
            >
              {{ c.label }}
              <span v-if="sort?.key === c.key" aria-hidden="true">{{ sort.dir === 'asc' ? '▲' : '▼' }}</span>
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          <tr v-if="loading" v-for="i in 8" :key="i" role="row">
            <td :colspan="columns.length + 1" class="h-10 animate-pulse bg-slate-100" />
          </tr>
          <tr
            v-for="item in items"
            v-else
            :key="item.id"
            role="row"
            tabindex="0"
            class="border-b border-border hover:bg-accent-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            :class="selection?.includes(item.id) ? 'bg-accent-soft' : ''"
            @keydown.enter="emit('open', item.id)"
            @keydown.space.prevent="emit('toggleSelect', item.id)"
          >
            <td v-if="selection" class="px-2 py-2">
              <input
                type="checkbox"
                :checked="selection?.includes(item.id)"
                :aria-label="`Select ${item.id}`"
                @change="emit('toggleSelect', item.id)"
              />
            </td>
            <td
              v-for="c in columns"
              :key="c.key"
              role="gridcell"
              class="px-3 py-2"
              :class="c.align === 'right' ? 'text-right tabular-nums' : ''"
            >
              <StatusBadge v-if="statusKey && c.key === statusKey" :status="item[c.key]" />
              <span v-else>{{ item[c.key] }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="sr-only" aria-live="polite">{{ selection?.length || 0 }} selected</p>
    <div v-if="total" class="mt-3 flex items-center justify-between text-sm text-muted">
      <span>{{ total }} total</span>
      <div class="flex gap-2">
        <button :disabled="(page || 1) <= 1" class="rounded border border-border px-3 py-1 disabled:opacity-50" @click="emit('page', (page || 1) - 1)">Prev</button>
        <span class="px-2 py-1">Page {{ page }} of {{ Math.ceil(total / (pageSize || 20)) }}</span>
        <button :disabled="(page || 1) >= Math.ceil(total / (pageSize || 20))" class="rounded border border-border px-3 py-1 disabled:opacity-50" @click="emit('page', (page || 1) + 1)">Next</button>
      </div>
    </div>
  </div>
</template>
