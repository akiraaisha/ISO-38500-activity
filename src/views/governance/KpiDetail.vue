<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { mockApi } from '../../mock/api'
import type { KpiSeries } from '../../types'
import ChartPanel from '../../components/ChartPanel.vue'

const route = useRoute()
const router = useRouter()
const series = ref<KpiSeries | null>(null)
const loading = ref(true)

const kpiId = computed(() => String(route.params.kpiId))

const option = computed(() => {
  if (!series.value) return {}
  const s = series.value
  return {
    title: { text: s.kpiId + ' — Daily Trend', left: 'center', textStyle: { fontSize: 13 } },
    tooltip: { trigger: 'axis' },
    legend: { data: ['Value', '7-day MA'], bottom: 0 },
    xAxis: { type: 'category', data: s.days },
    yAxis: { type: 'value' },
    series: [
      { name: 'Value', type: 'line', data: s.values, smooth: true, lineStyle: { color: '#1F6FEB' } },
      { name: '7-day MA', type: 'line', data: s.ma7, smooth: true, lineStyle: { type: 'dashed', color: '#64748B' } },
    ],
    markLine: { silent: true, data: [
      { yAxis: s.bands.ok, lineStyle: { color: '#16A34A' }, label: { formatter: 'OK' } },
      { yAxis: s.bands.warn, lineStyle: { color: '#D97706' }, label: { formatter: 'Warn' } },
    ] }
  }
})

onMounted(async () => {
  series.value = await mockApi.getKpiSeries(kpiId.value)
  loading.value = false
})
</script>

<template>
  <div class="space-y-4">
    <button class="text-sm text-accent" @click="router.back()">← Back</button>
    <h1 class="text-xl font-bold text-base">KPI Detail: {{ kpiId }}</h1>
    <ChartPanel :option="option" :loading="loading" :height="400" />
    <div v-if="series" class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 text-left text-xs uppercase text-muted"><tr><th class="px-3 py-2">Day</th><th class="px-3 py-2">Value</th><th class="px-3 py-2">7-day MA</th></tr></thead>
        <tbody>
          <tr v-for="(d, i) in series.days" :key="d" class="border-b border-border">
            <td class="px-3 py-2">{{ d }}</td><td class="px-3 py-2 tabular-nums">{{ series.values[i] }}</td><td class="px-3 py-2 tabular-nums">{{ series.ma7[i] }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
