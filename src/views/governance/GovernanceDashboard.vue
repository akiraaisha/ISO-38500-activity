<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { mockApi } from '../../mock/api'
import type { KpiSummary } from '../../types'
import KpiCard from '../../components/KpiCard.vue'
import ChartPanel from '../../components/ChartPanel.vue'
import FilterBar from '../../components/FilterBar.vue'

const router = useRouter()
const kpis = ref<KpiSummary[]>([])
const loading = ref(true)
const filters = ref({ dateFrom: '', dateTo: '', region: 'All', status: 'All' })

// ── Professional TAT line chart with threshold bands + gradient area ──
const tatOption = computed(() => ({
  title: { text: 'Claim Turnaround Time (days)', left: 'center', top: 6, textStyle: { fontSize: 13, fontWeight: 600, color: '#0F172A', fontFamily: 'Work Sans' } },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(15,23,42,0.94)',
    borderColor: 'rgba(15,23,42,0.94)',
    borderWidth: 1,
    borderRadius: 8,
    padding: [10, 14],
    textStyle: { color: '#F8FAFC', fontSize: 12, fontFamily: 'Work Sans' },
    valueFormatter: (v: number) => v.toFixed(1) + ' days',
    axisPointer: { type: 'cross', lineStyle: { color: '#CBD5E1', type: 'dashed' }, crossStyle: { color: '#CBD5E1' } },
  },
  legend: { data: ['Daily TAT', '7-day MA'], top: 32, textStyle: { fontSize: 11, color: '#475569', fontFamily: 'Work Sans' }, itemWidth: 12, itemHeight: 12, icon: 'roundRect' },
  grid: { left: 52, right: 28, top: 72, bottom: 44, containLabel: true },
  xAxis: {
    type: 'category', boundaryGap: false,
    data: ['Jun 14','Jun 15','Jun 16','Jun 17','Jun 18','Jun 19','Jun 20'],
    axisLine: { lineStyle: { color: '#CBD5E1' } },
    axisLabel: { fontSize: 11, color: '#64748B', fontFamily: 'Work Sans' },
    axisTick: { show: false },
  },
  yAxis: {
    type: 'value', name: 'days', nameTextStyle: { fontSize: 11, color: '#94A3B8', fontFamily: 'Work Sans', padding: [0,0,0,4] },
    max: 8, splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
    axisLabel: { fontSize: 11, color: '#64748B', fontFamily: 'Work Sans' },
  },
  visualMap: {
    show: false, type: 'piecewise', dimension: 1,
    pieces: [
      { lte: 3, color: '#16A34A' },
      { gt: 3, lte: 4, color: '#D97706' },
      { gt: 4, color: '#DC2626' },
    ],
  },
  series: [
    {
      name: 'Daily TAT', type: 'line', smooth: 0.4, data: [5.2, 4.8, 6.1, 5.5, 4.9, 5.3, 4.7],
      symbol: 'circle', symbolSize: 7, lineStyle: { width: 2.5 },
      itemStyle: { borderColor: '#fff', borderWidth: 2 },
      areaStyle: {
        color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: 'rgba(31,111,235,0.22)' }, { offset: 1, color: 'rgba(31,111,235,0.01)' }] },
      },
      markLine: {
        silent: true, symbol: 'none',
        data: [
          { yAxis: 3, lineStyle: { color: '#16A34A', type: 'dashed', width: 1.5 }, label: { formatter: 'Target ≤3d', position: 'insideEndTop', fontSize: 10, color: '#16A34A', fontFamily: 'Work Sans', fontWeight: 600 } },
          { yAxis: 4, lineStyle: { color: '#D97706', type: 'dashed', width: 1.5 }, label: { formatter: 'Warn >4d', position: 'insideEndTop', fontSize: 10, color: '#D97706', fontFamily: 'Work Sans', fontWeight: 600 } },
        ],
      },
    },
    {
      name: '7-day MA', type: 'line', smooth: true, data: [5.0, 5.0, 5.2, 5.3, 5.3, 5.3, 5.2],
      symbol: 'none', lineStyle: { type: [6, 6], width: 1.5, color: '#1F6FEB' },
    },
  ],
}))

// ── Professional ISO 38500 radar with split area styling ──
const isoOption = computed(() => ({
  title: { text: 'ISO 38500 Governance Scorecard', left: 'center', top: 6, textStyle: { fontSize: 13, fontWeight: 600, color: '#0F172A', fontFamily: 'Work Sans' } },
  tooltip: {
    backgroundColor: 'rgba(15,23,42,0.94)', borderColor: 'rgba(15,23,42,0.94)', borderWidth: 1, borderRadius: 8, padding: [10, 14],
    textStyle: { color: '#F8FAFC', fontSize: 12, fontFamily: 'Work Sans' },
  },
  legend: { bottom: 4, textStyle: { fontSize: 11, color: '#475569', fontFamily: 'Work Sans' }, itemWidth: 12, itemHeight: 12, icon: 'roundRect' },
  radar: {
    center: ['50%', '54%'], radius: '60%',
    indicator: [
      { name: 'Responsibility', max: 100 },
      { name: 'Strategy', max: 100 },
      { name: 'Acquisition', max: 100 },
      { name: 'Performance', max: 100 },
      { name: 'Conformance', max: 100 },
      { name: 'Human Behaviour', max: 100 },
    ],
    axisName: { color: '#475569', fontSize: 11, fontFamily: 'Work Sans', fontWeight: 500 },
    splitLine: { lineStyle: { color: '#E2E8F0' } },
    splitArea: { areaStyle: { color: ['rgba(248,250,252,0.6)', 'rgba(241,245,249,0.6)'] } },
    axisLine: { lineStyle: { color: '#E2E8F0' } },
  },
  series: [{
    type: 'radar',
    data: [{
      value: [82, 78, 75, 88, 91, 80], name: 'Current',
      areaStyle: { color: 'rgba(31,111,235,0.22)' },
      lineStyle: { color: '#1F6FEB', width: 2.5 },
      itemStyle: { color: '#1F6FEB', borderColor: '#fff', borderWidth: 2 },
      symbol: 'circle', symbolSize: 7,
    }],
  }],
}))

// ── Professional coverage gauge with fixed value-text positioning ──
const coverageOption = computed(() => ({
  title: { text: 'Population Coverage Rate', left: 'center', top: 6, textStyle: { fontSize: 13, fontWeight: 600, color: '#0F172A', fontFamily: 'Work Sans' } },
  tooltip: {
    backgroundColor: 'rgba(15,23,42,0.94)', borderColor: 'rgba(15,23,42,0.94)', borderWidth: 1, borderRadius: 8, padding: [10, 14],
    textStyle: { color: '#F8FAFC', fontSize: 12, fontFamily: 'Work Sans' },
    formatter: '{b}: <b>{c}%</b>',
  },
  series: [{
    type: 'gauge',
    radius: '78%',
    center: ['50%', '58%'],
    startAngle: 210, endAngle: -30,
    min: 0, max: 100,
    progress: { show: true, width: 16, roundCap: true,
      itemStyle: { color: '#16A34A' } },
    axisLine: { lineStyle: { width: 16, color: [
      [0.70, '#DC2626'], [0.85, '#D97706'], [1, '#16A34A'],
    ], roundCap: true } },
    pointer: { show: true, length: '52%', width: 4, itemStyle: { color: '#0F172A' } },
    anchor: { show: true, size: 10, itemStyle: { color: '#0F172A', borderColor: '#fff', borderWidth: 2, shadowBlur: 4, shadowColor: 'rgba(15,23,42,0.2)' } },
    axisTick: { show: false },
    splitLine: { length: 10, distance: 4, lineStyle: { color: '#CBD5E1', width: 1 } },
    axisLabel: { distance: 22, fontSize: 10, color: '#94A3B8', fontFamily: 'Work Sans' },
    detail: {
      valueAnimation: true,
      formatter: '{value}%',
      fontSize: 28, fontWeight: 700, color: '#0F172A', fontFamily: 'Work Sans',
      offsetCenter: [0, '38%'],
    },
    title: { show: true, offsetCenter: [0, '68%'], fontSize: 11, color: '#64748B', fontFamily: 'Work Sans' },
    data: [{ value: 87.3, name: 'Coverage' }],
  }],
}))

onMounted(async () => {
  kpis.value = await mockApi.getKpis()
  loading.value = false
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-xl font-bold text-base">Governance Dashboard</h1>
      <span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
        <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" /> ISO 38500 Aligned
      </span>
    </div>
    <FilterBar v-model="filters" @apply="() => {}" />

    <section aria-label="KPI Summary" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard v-for="k in kpis" :key="k.id" :label="k.label" :value="k.value" :unit="k.unit" :delta="k.delta" :state="k.state" @navigate="router.push(`/governance/kpi/${k.id}`)" />
    </section>

    <div class="grid gap-3 lg:grid-cols-2">
      <ChartPanel title="Claim Turnaround Time" :option="tatOption" :loading="loading" :height="340" />
      <ChartPanel title="ISO 38500 Scorecard" :option="isoOption" :loading="loading" :height="340" />
    </div>
    <ChartPanel title="Coverage Rate" :option="coverageOption" :loading="loading" :height="320" />

    <p class="text-xs text-muted">⚠ All data synthetic — mock data for demo only</p>
  </div>
</template>
