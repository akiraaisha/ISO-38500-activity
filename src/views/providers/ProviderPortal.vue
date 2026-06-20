<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { mockApi } from '../../mock/api'
import ClaimSubmissionForm from '../../components/ClaimSubmissionForm.vue'
import ChartPanel from '../../components/ChartPanel.vue'
import KpiCard from '../../components/KpiCard.vue'
import type { KpiSummary } from '../../types'

const kpis = ref<KpiSummary[]>([])
const toast = ref('')

const volumeOption = computed(() => ({
  title: { text: 'Weekly Claim Volume', left: 'center', textStyle: { fontSize: 13 } },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['W1','W2','W3','W4'] },
  yAxis: { type: 'value' },
  series: [{ type: 'bar', data: [45, 52, 38, 61], itemStyle: { color: '#1F6FEB' } }]
}))

onMounted(async () => { kpis.value = await mockApi.getKpis() })

function onSubmit(_data: any) {
  toast.value = 'Claim submitted (mock) — CLM-' + Date.now()
  setTimeout(() => toast.value = '', 3000)
}
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-xl font-bold text-base">Provider Portal</h1>
    <section class="grid gap-3 sm:grid-cols-3">
      <KpiCard v-for="k in kpis.slice(0,3)" :key="k.id" :label="k.label" :value="k.value" :unit="k.unit" :delta="k.delta" :state="k.state" />
    </section>
    <div class="grid gap-4 lg:grid-cols-2">
      <ClaimSubmissionForm @submit="onSubmit" />
      <ChartPanel title="Claim Volume" :option="volumeOption" :height="300" />
    </div>
    <div v-if="toast" role="status" class="fixed bottom-4 right-4 rounded bg-success px-4 py-2 text-sm text-white shadow-lg">{{ toast }}</div>
  </div>
</template>
