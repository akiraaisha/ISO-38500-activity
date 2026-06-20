<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  title?: string
  option: any
  loading?: boolean
  error?: string
  height?: number
}>()
const emit = defineEmits<{ (e: 'chartClick', p: any): void; (e: 'retry'): void }>()

const el = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

function init() {
  if (el.value) {
    chart = echarts.init(el.value, undefined, { renderer: 'canvas' })
    chart.setOption(props.option)
    chart.on('click', (p: any) => emit('chartClick', p))
  }
}

onMounted(() => {
  init()
  window.addEventListener('resize', resize)
})
watch(() => props.option, (o) => chart?.setOption(o, true), { deep: true })
function resize() { chart?.resize() }
onBeforeUnmount(() => { chart?.dispose(); window.removeEventListener('resize', resize) })
</script>

<template>
  <section class="rounded-xl border border-border bg-surface p-5 shadow-sm transition-shadow hover:shadow-md">
    <header v-if="title" class="mb-4 flex items-center justify-between">
      <h3 class="text-sm font-semibold text-slate-800 tracking-tight">{{ title }}</h3>
      <slot name="actions" />
    </header>
    <div
      ref="el"
      :style="{ height: (height ?? 320) + 'px' }"
      role="img"
      :aria-label="title || 'Chart'"
      class="w-full"
      :aria-busy="loading"
    />
    <div v-if="error" class="mt-2 text-sm text-danger">
      {{ error }} <button class="underline" @click="emit('retry')">Retry</button>
    </div>
  </section>
</template>
