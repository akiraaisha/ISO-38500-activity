<script setup lang="ts">
defineProps<{
  events: { id: string; action: string; actor: string; target: string; timestamp: string; details?: string }[]
}>()
</script>

<template>
  <ol class="relative space-y-4 border-l-2 border-border pl-4" aria-label="Event timeline">
    <li v-for="ev in events" :key="ev.id" class="relative">
      <span class="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-accent ring-2 ring-surface" aria-hidden="true" />
      <p class="text-sm font-medium text-base">{{ ev.action }}</p>
      <p class="text-xs text-muted">{{ ev.actor }} → {{ ev.target }}</p>
      <time class="text-xs text-muted" :datetime="ev.timestamp">{{ new Date(ev.timestamp).toLocaleString() }}</time>
      <p v-if="ev.details" class="mt-1 text-sm text-muted">{{ ev.details }}</p>
    </li>
  </ol>
</template>
