<script setup lang="ts">
defineProps<{
  modelValue: { from?: string; to?: string; region?: string; status?: string }
  regions?: string[]
  statuses?: string[]
  loading?: boolean
}>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: any): void
  (e: 'apply'): void
  (e: 'reset'): void
}>()
</script>

<template>
  <form
    role="search"
    class="flex flex-wrap items-end gap-3"
    @submit.prevent="emit('apply')"
    @keydown.esc="emit('reset')"
  >
    <label class="flex flex-col text-xs text-muted">
      From
      <input
        type="date"
        :value="modelValue.from"
        class="mt-1 rounded border border-slate-300 px-2 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        @input="emit('update:modelValue', { ...modelValue, from: ($event.target as HTMLInputElement).value })"
      />
    </label>
    <label class="flex flex-col text-xs text-muted">
      To
      <input
        type="date"
        :value="modelValue.to"
        class="mt-1 rounded border border-slate-300 px-2 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        @input="emit('update:modelValue', { ...modelValue, to: ($event.target as HTMLInputElement).value })"
      />
    </label>
    <label v-if="regions" class="flex flex-col text-xs text-muted">
      Region
      <select
        :value="modelValue.region"
        class="mt-1 rounded border border-slate-300 px-2 py-1 text-sm"
        @change="emit('update:modelValue', { ...modelValue, region: ($event.target as HTMLSelectElement).value })"
      >
        <option value="">All</option>
        <option v-for="r in regions" :key="r">{{ r }}</option>
      </select>
    </label>
    <label v-if="statuses" class="flex flex-col text-xs text-muted">
      Status
      <select
        :value="modelValue.status"
        class="mt-1 rounded border border-slate-300 px-2 py-1 text-sm"
        @change="emit('update:modelValue', { ...modelValue, status: ($event.target as HTMLSelectElement).value })"
      >
        <option value="">All</option>
        <option v-for="s in statuses" :key="s">{{ s }}</option>
      </select>
    </label>
    <button
      type="submit"
      :disabled="loading"
      class="rounded bg-accent px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50"
    >
      Apply
    </button>
    <button
      type="button"
      @click="emit('reset')"
      class="rounded border border-border px-3 py-1.5 text-sm"
    >
      Reset
    </button>
    <p class="sr-only" aria-live="polite">{{ loading ? 'Loading' : '' }}</p>
  </form>
</template>
