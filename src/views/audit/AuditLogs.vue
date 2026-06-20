<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { mockApi } from '../../mock/api'
import type { AuditEvent } from '../../types'
import AuditLogTable from '../../components/AuditLogTable.vue'
import AuditDetailDrawer from '../../components/AuditDetailDrawer.vue'
import ChartPanel from '../../components/ChartPanel.vue'

const events = ref<AuditEvent[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(true)
const selected = ref<AuditEvent | null>(null)
const drawerOpen = ref(false)
const actionFilter = ref('All')

const timelineOption = computed(() => {
  const counts: Record<string, number> = {}
  events.value.forEach(e => { const d = e.timestamp.slice(0, 10); counts[d] = (counts[d] || 0) + 1 })
  const days = Object.keys(counts).sort()
  return {
    title: { text: 'Events per Day', left: 'center', textStyle: { fontSize: 13 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: days },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: days.map(d => counts[d]), itemStyle: { color: '#1F6FEB' } }]
  }
})

async function load() {
  loading.value = true
  const res = await mockApi.getAuditEvents({ action: actionFilter.value, page: page.value, size: 20 })
  events.value = res.items; total.value = res.total; loading.value = false
}

function open(id: string) {
  selected.value = events.value.find(e => e.id === id) || null
  drawerOpen.value = true
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-xl font-bold text-base">Audit Logs</h1>
    <div class="flex gap-2">
      <select v-model="actionFilter" class="rounded border border-border px-3 py-2 text-sm" @change="load">
        <option>All</option><option>LOGIN</option><option>APPROVE</option><option>DENY</option><option>EXPORT</option><option>UPDATE_ROLE</option>
      </select>
    </div>
    <ChartPanel title="Event Timeline" :option="timelineOption" :height="240" />
    <AuditLogTable :events="events" :loading="loading" :page="page" :page-size="20" :total="total" @open="open" @page="page = $event; load()" />
    <AuditDetailDrawer :event="selected" :open="drawerOpen" @close="drawerOpen = false" />
  </div>
</template>
