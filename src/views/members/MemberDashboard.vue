<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { mockApi } from '../../mock/api'
import type { Member } from '../../types'
import MemberCard from '../../components/MemberCard.vue'
import ChartPanel from '../../components/ChartPanel.vue'

const route = useRoute()
const member = ref<Member | null>(null)
const loading = ref(true)

const benefitsOption = computed(() => ({
  title: { text: 'Benefits Utilization', left: 'center', textStyle: { fontSize: 13 } },
  tooltip: { trigger: 'item' },
  series: [{ type: 'pie', radius: ['40%','70%'], data: [
    { value: 12, name: 'Inpatient' }, { value: 8, name: 'Outpatient' }, { value: 5, name: 'Emergency' }, { value: 3, name: 'Preventive' }
  ] }]
}))

onMounted(async () => { member.value = await mockApi.getMember(String(route.params.id)) || null; loading.value = false })
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-xl font-bold text-base">Member Dashboard</h1>
    <div v-if="loading" class="h-40 animate-pulse rounded bg-slate-100" />
    <div v-else-if="member" class="grid gap-4 lg:grid-cols-3">
      <MemberCard :member="member" />
      <div class="lg:col-span-2 space-y-4">
        <ChartPanel title="Benefits" :option="benefitsOption" :height="280" />
        <section class="rounded-lg border border-border bg-surface p-4 shadow-sm">
          <h3 class="mb-2 text-sm font-semibold">Recent Claims</h3>
          <p class="text-sm text-muted">No claims in mock data for this member.</p>
        </section>
      </div>
    </div>
  </div>
</template>
