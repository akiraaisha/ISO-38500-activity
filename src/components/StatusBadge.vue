<script setup lang="ts">
import type { ClaimStatus } from '../types'

const props = defineProps<{ status: ClaimStatus | string }>()
const map: Record<string, string> = {
  Pending: 'bg-warn/10 text-warn',
  'In Review': 'bg-accent-soft text-accent',
  Approved: 'bg-success/10 text-success',
  Denied: 'bg-danger/10 text-danger',
  Appealed: 'bg-slate-200 text-slate-700',
  Active: 'bg-success/10 text-success',
  Lapsed: 'bg-danger/10 text-danger',
}
const dotMap: Record<string, string> = {
  Pending: 'bg-warn', 'In Review': 'bg-accent', Approved: 'bg-success', Denied: 'bg-danger', Appealed: 'bg-slate-500',
  Active: 'bg-success', Lapsed: 'bg-danger',
}
</script>

<template>
  <span
    role="status"
    :aria-label="`Status: ${status}`"
    class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
    :class="map[status as string] || 'bg-slate-200 text-slate-700'"
  >
    <span class="h-1.5 w-1.5 rounded-full" :class="dotMap[status as string] || 'bg-slate-500'" aria-hidden="true" />
    {{ status }}
  </span>
</template>
