<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ (e: 'submit', data: any): void }>()

const form = ref({
  memberName: '',
  nhisId: '',
  diagnosis: '',
  amount: 0,
  serviceDate: '',
  notes: '',
})
const error = ref('')

function submit() {
  if (!form.value.memberName || !form.value.nhisId || !form.value.diagnosis || form.value.amount <= 0) {
    error.value = 'All fields required'; return
  }
  error.value = ''
  emit('submit', { ...form.value })
}
</script>

<template>
  <form class="space-y-4 rounded-lg border border-border bg-surface p-4 shadow-sm" aria-labelledby="csf-h" @submit.prevent="submit">
    <h3 id="csf-h" class="text-sm font-semibold text-base">Submit Claim</h3>
    <div class="grid gap-3 sm:grid-cols-2">
      <label class="block text-sm">Member Name
        <input type="text" v-model="form.memberName" required class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
      </label>
      <label class="block text-sm">NHIS ID
        <input type="text" v-model="form.nhisId" required class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
      </label>
      <label class="block text-sm">Diagnosis Code
        <input type="text" v-model="form.diagnosis" placeholder="ICD-10" required class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
      </label>
      <label class="block text-sm">Amount (₱)
        <input type="number" min="0" v-model="form.amount" required class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
      </label>
      <label class="block text-sm">Service Date
        <input type="date" v-model="form.serviceDate" required class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
      </label>
    </div>
    <label class="block text-sm">Clinical Notes
      <textarea v-model="form.notes" rows="3" class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" placeholder="De-identified summary only" />
    </label>
    <p v-if="error" role="alert" class="text-sm text-danger">{{ error }}</p>
    <p class="text-xs text-muted">⚠ Synthetic — do not enter real patient data</p>
    <div class="flex justify-end">
      <button type="submit" class="rounded bg-accent px-4 py-2 text-sm text-white">Submit Claim</button>
    </div>
  </form>
</template>
