<script setup lang="ts">
import type { ThresholdState } from '../types'

const props = defineProps<{
  label: string
  value: number | string
  unit?: string
  delta?: number
  state?: ThresholdState
  href?: string
}>()
const emit = defineEmits<{ (e: 'navigate', href: string): void }>()

const stateColors: Record<ThresholdState, string> = {
  ok: 'bg-success', warn: 'bg-warn', breach: 'bg-danger',
}
const stateBg: Record<ThresholdState, string> = {
  ok: 'border-success/30', warn: 'border-warn/30', breach: 'border-danger/30',
}
</script>

<template>
  <article
    tabindex="0"
    role="group"
    class="cursor-pointer rounded-lg border bg-surface p-4 shadow-sm transition hover:ring-2 hover:ring-accent/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
    :class="state ? stateBg[state] : 'border-border'"
    @keydown.enter="href && emit('navigate', href)"
    @keydown.space.prevent="href && emit('navigate', href)"
    @click="href && emit('navigate', href)"
  >
    <header class="flex items-center justify-between">
      <h3 class="text-sm font-medium text-slate-700">{{ label }}</h3>
      <span v-if="state" class="h-2 w-2 rounded-full" :class="stateColors[state]" aria-hidden="true" />
    </header>
    <div class="mt-2 flex items-baseline gap-2">
      <span class="text-2xl font-semibold tabular-nums text-base">{{ value }}</span>
      <span v-if="unit" class="text-xs text-muted">{{ unit }}</span>
      <span v-if="delta !== undefined" class="ml-auto text-xs font-medium"
        :class="delta > 0 ? 'text-success' : delta < 0 ? 'text-danger' : 'text-muted'">
        {{ delta > 0 ? '▲' : delta < 0 ? '▼' : '—' }}{{ Math.abs(delta) }}
      </span>
    </div>
    <footer class="mt-2 text-xs text-muted"><slot name="footer" /></footer>
    <p v-if="state === 'breach'" class="sr-only" aria-live="polite">{{ label }} breached threshold</p>
  </article>
</template>
