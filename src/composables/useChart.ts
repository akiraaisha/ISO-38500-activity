import { watch, onMounted, onBeforeUnmount, type Ref } from 'vue'
import * as echarts from 'echarts'

export function useChart(el: Ref<HTMLElement | undefined>, option: Ref<any>) {
  let chart: echarts.ECharts | null = null

  onMounted(() => {
    if (el.value) {
      chart = echarts.init(el.value)
      chart.setOption(option.value)
      window.addEventListener('resize', resize)
    }
  })

  watch(option, (o) => chart?.setOption(o, true), { deep: true })

  function resize() { chart?.resize() }

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    chart?.dispose()
  })

  return { chart, resize }
}
