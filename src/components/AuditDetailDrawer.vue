<script setup lang="ts">
import type { AuditEvent } from '../types'

const props = defineProps<{ event: AuditEvent | null; open: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="drawer-h" @keydown.esc="emit('close')" tabindex="-1">
      <div class="absolute inset-0 bg-base/40" @click="emit('close')" aria-hidden="true" />
      <aside class="relative h-full w-full max-w-md overflow-y-auto bg-surface shadow-xl">
        <header class="flex items-center justify-between border-b border-border p-4">
          <h2 id="drawer-h" class="text-sm font-semibold text-base">Audit Event Detail</h2>
          <button class="rounded p-1 text-muted hover:bg-slate-100" aria-label="Close" @click="emit('close')">✕</button>
        </header>
        <div v-if="event" class="space-y-3 p-4 text-sm">
          <dl class="space-y-1">
            <div class="flex justify-between"><dt class="text-muted">Event ID</dt><dd class="font-mono">{{ event.id }}</dd></div>
            <div class="flex justify-between"><dt class="text-muted">Actor</dt><dd>{{ event.actor }}</dd></div>
            <div class="flex justify-between"><dt class="text-muted">Action</dt><dd>{{ event.action }}</dd></div>
            <div class="flex justify-between"><dt class="text-muted">Target</dt><dd>{{ event.target }}</dd></div>
            <div class="flex justify-between"><dt class="text-muted">Timestamp</dt><dd><time :datetime="event.timestamp">{{ new Date(event.timestamp).toLocaleString() }}</time></dd></div>
          </dl>
          <div>
            <p class="mb-1 text-xs uppercase text-muted">Details</p>
            <pre class="overflow-x-auto rounded bg-slate-50 p-3 text-xs">{{ JSON.stringify(event.details, null, 2) }}</pre>
          </div>
        </div>
        <p v-else class="p-4 text-sm text-muted">No event selected.</p>
      </aside>
    </div>
  </Teleport>
</template>
