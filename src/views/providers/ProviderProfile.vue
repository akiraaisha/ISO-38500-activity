<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { mockApi } from '../../mock/api'
import type { Provider } from '../../types'
import ProviderCard from '../../components/ProviderCard.vue'
import ChartPanel from '../../components/ChartPanel.vue'

const route = useRoute()
const provider = ref<Provider | null>(null)
const loading = ref(true)

const statsOption = computed(() => ({
  title: { text: 'Monthly Performance', left: 'center', textStyle: { fontSize: 13 } },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['Jan','Feb','Mar','Apr','May','Jun'] },
  yAxis: [{ type: 'value', name: 'Claims' }, { type: 'value', name: 'Denial %' }],
  series: [
    { type: 'bar', data: [120, 145, 110, 167, 134, 178], itemStyle: { color: '#1F6FEB' } },
    { type: 'line', yAxisIndex: 1, data: [4.2, 3.8, 5.1, 4.5, 3.9, 4.3], lineStyle: { color: '#D97706' } },
  ]
}))

onMounted(async () => { provider.value = await mockApi.getProvider(String(route.params.id)) || null; loading.value = false })
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-xl font-bold text-base">Provider Profile</h1>
    <div v-if="loading" class="h-40 animate-pulse rounded bg-slate-100" />
    <div v-else-if="provider" class="grid gap-4 lg:grid-cols-3">
      <ProviderCard :provider="provider" />
      <div class="lg:col-span-2">
        <ChartPanel title="Performance" :option="statsOption" :height="320" />
      </div>
    </div>
  </div>
</template>
