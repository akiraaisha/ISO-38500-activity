<script setup lang="ts">
defineProps<{
  selectedCount: number
}>()
const emit = defineEmits<{
  (e: 'approve'): void
  (e: 'deny'): void
  (e: 'clear'): void
}>()
</script>

<template>
  <div
    v-if="selectedCount > 0"
    role="toolbar"
    aria-label="Bulk actions"
    class="sticky bottom-0 z-10 flex items-center justify-between border border-border bg-base px-4 py-3 text-white shadow-lg"
  >
    <p class="text-sm" aria-live="polite">{{ selectedCount }} selected</p>
    <div class="flex gap-2">
      <button class="rounded bg-success px-3 py-1.5 text-sm" @click="emit('approve')">Approve All</button>
      <button class="rounded bg-danger px-3 py-1.5 text-sm" @click="emit('deny')">Deny All</button>
      <button class="rounded border border-border px-3 py-1.5 text-sm" @click="emit('clear')">Clear</button>
    </div>
  </div>
</template>
