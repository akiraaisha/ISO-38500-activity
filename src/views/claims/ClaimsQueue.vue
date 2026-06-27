<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { mockApi } from '../../mock/api'
import type { Claim } from '../../types'
import DataTable from '../../components/DataTable.vue'
import FilterBar from '../../components/FilterBar.vue'
import BulkActionBar from '../../components/BulkActionBar.vue'
import ChartPanel from '../../components/ChartPanel.vue'

const router = useRouter()
const items = ref<Claim[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 20
const loading = ref(true)
const sort = ref<{ key: string; dir: 'asc'|'desc' }>({ key: 'createdAt', dir: 'desc' })
const statusFilter = ref('All')
const selection = ref<string[]>([])

const throughputOption = computed(() => ({
  title: { text: 'Daily Claims Throughput', left: 'center', top: 6, textStyle: { fontSize: 13, fontWeight: 600, color: '#0F172A', fontFamily: 'Work Sans' } },
  tooltip: {
    trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(31,111,235,0.06)' } },
    backgroundColor: 'rgba(15,23,42,0.94)', borderColor: 'rgba(15,23,42,0.94)', borderWidth: 1, borderRadius: 8, padding: [10, 14],
    textStyle: { color: '#F8FAFC', fontSize: 12, fontFamily: 'Work Sans' },
  },
  grid: { left: 48, right: 24, top: 56, bottom: 36, containLabel: true },
  xAxis: { type: 'category', data: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], axisLine: { lineStyle: { color: '#CBD5E1' } }, axisLabel: { fontSize: 11, color: '#64748B', fontFamily: 'Work Sans' }, axisTick: { show: false } },
  yAxis: { type: 'value', splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } }, axisLabel: { fontSize: 11, color: '#64748B', fontFamily: 'Work Sans' } },
  series: [{
    type: 'bar', data: [120, 145, 98, 167, 134, 78, 56], barWidth: '52%',
    itemStyle: {
      borderRadius: [6, 6, 0, 0],
      color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#1F6FEB' }, { offset: 1, color: '#3B82F6' }] },
    },
    emphasis: { itemStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#1F6FEB' }, { offset: 1, color: '#2563EB' }] } } },
  }],
}))

const columns = [
  { key: 'id', label: 'Claim ID', sortable: true },
  { key: 'memberName', label: 'Member', sortable: true },
  { key: 'provider', label: 'Provider' },
  { key: 'claimType', label: 'Type' },
  { key: 'amount', label: 'Amount', sortable: true, align: 'right' as const },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'ageDays', label: 'Age (d)', sortable: true, align: 'right' as const },
]

async function load() {
  loading.value = true
  const sortParam = (sort.value.dir === 'desc' ? '-' : '') + sort.value.key
  const res = await mockApi.getClaims({ status: statusFilter.value, page: page.value, size: pageSize, sort: sortParam })
  items.value = res.items
  total.value = res.total
  loading.value = false
}

function onSort(key: string) {
  if (sort.value.key === key) sort.value.dir = sort.value.dir === 'asc' ? 'desc' : 'asc'
  else { sort.value.key = key; sort.value.dir = 'asc' }
  load()
}

function toggleSelect(id: string) {
  const i = selection.value.indexOf(id)
  if (i >= 0) selection.value.splice(i, 1)
  else selection.value.push(id)
}

function toggleAll(ids: string[]) {
  if (ids.every(id => selection.value.includes(id))) selection.value = selection.value.filter(id => !ids.includes(id))
  else selection.value = [...new Set([...selection.value, ...ids])]
}

async function bulkApprove() {
  await mockApi.batchApprove(selection.value)
  selection.value = []
  load()
}

onMounted(load)
</script>

<template>
  <div class="space-y-4 pb-20">
    <h1 class="text-xl font-bold text-base">Claims Queue</h1>
    <FilterBar :model-value="{ status: statusFilter }" @update:model-value="statusFilter = $event.status || 'All'" @apply="load" />

    <ChartPanel title="Throughput" :option="throughputOption" :height="240" />

    <DataTable
      :items="items" :columns="columns" :sort="sort" :loading="loading"
      :selection="selection" :page="page" :page-size="pageSize" :total="total"
      status-key="status"
      @sort="onSort" @toggle-select="toggleSelect" @toggle-all="toggleAll"
      @open="router.push(`/claims/${$event}`)" @page="page = $event; load()"
    />

    <BulkActionBar :selected-count="selection.length" @approve="bulkApprove" @deny="bulkApprove" @clear="selection = []" />
  </div>
</template>
