<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ totalSteps: number }>()
const emit = defineEmits<{ (e: 'complete', data: any): void; (e: 'cancel'): void }>()

const step = ref(0)
const formData = ref<Record<string, any>>({})
const error = ref('')

const steps = ['Eligibility', 'Personal Info', 'Plan', 'Dependents', 'Review']

function next() {
  if (step.value < steps.length - 1) step.value++
}
function prev() {
  if (step.value > 0) step.value--
}
function finish() {
  emit('complete', formData.value)
}
</script>

<template>
  <div class="rounded-lg border border-border bg-surface p-6 shadow-sm" role="dialog" aria-labelledby="wiz-h">
    <h2 id="wiz-h" class="mb-4 text-lg font-semibold text-base">Member Enrollment</h2>
    <ol class="mb-6 flex flex-wrap gap-2" aria-label="Steps">
      <li v-for="(s, i) in steps" :key="s" class="flex items-center gap-2">
        <span
          :aria-current="i === step ? 'step' : undefined"
          class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium"
          :class="i <= step ? 'bg-accent text-white' : 'bg-slate-100 text-muted'"
        >{{ i + 1 }}</span>
        <span class="text-sm" :class="i <= step ? 'text-base' : 'text-muted'">{{ s }}</span>
        <span v-if="i < steps.length - 1" class="text-muted" aria-hidden="true">→</span>
      </li>
    </ol>
    <div class="min-h-[200px]">
      <p class="text-sm text-muted">Step {{ step + 1 }} of {{ steps.length }}: {{ steps[step] }}</p>
      <!-- Step 0: Eligibility -->
      <div v-if="step === 0" class="mt-4 space-y-3">
        <label class="block text-sm">Date of Birth
          <input type="date" v-model="formData.dob" class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
        </label>
        <label class="block text-sm">Residency
          <select v-model="formData.region" class="mt-1 w-full rounded border border-border px-3 py-2 text-sm">
            <option value="" disabled>Select region…</option>
            <option>NCR</option><option>Region IV-A</option><option>Region VII</option><option>Other</option>
          </select>
        </label>
      </div>
      <!-- Step 1: Personal -->
      <div v-if="step === 1" class="mt-4 space-y-3">
        <label class="block text-sm">Full Name
          <input type="text" v-model="formData.name" class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
        </label>
        <label class="block text-sm">Email
          <input type="email" v-model="formData.email" class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
        </label>
      </div>
      <!-- Step 2: Plan -->
      <div v-if="step === 2" class="mt-4 space-y-3">
        <label class="block text-sm">Plan
          <select v-model="formData.plan" class="mt-1 w-full rounded border border-border px-3 py-2 text-sm">
            <option value="" disabled>Select plan…</option>
            <option>PhilHealth Konsulta</option><option>Indirect Contributor</option><option>Senior Citizen</option>
          </select>
        </label>
      </div>
      <!-- Step 3: Dependents -->
      <div v-if="step === 3" class="mt-4 space-y-3">
        <label class="block text-sm">Number of Dependents
          <input type="number" min="0" max="10" v-model="formData.dependents" class="mt-1 w-full rounded border border-border px-3 py-2 text-sm" />
        </label>
      </div>
      <!-- Step 4: Review -->
      <div v-if="step === 4" class="mt-4">
        <p class="text-sm text-muted">Review before submitting:</p>
        <dl class="mt-2 text-sm">
          <div v-for="(v, k) in formData" :key="k" class="flex justify-between border-b border-border py-1">
            <dt class="text-muted">{{ k }}</dt><dd>{{ v }}</dd>
          </div>
        </dl>
      </div>
      <p v-if="error" role="alert" class="mt-2 text-sm text-danger">{{ error }}</p>
    </div>
    <div class="mt-6 flex justify-between">
      <button type="button" class="rounded border border-border px-4 py-2 text-sm" :disabled="step === 0" @click="prev">Back</button>
      <div class="flex gap-2">
        <button type="button" class="rounded border border-border px-4 py-2 text-sm" @click="emit('cancel')">Cancel</button>
        <button v-if="step < steps.length - 1" type="button" class="rounded bg-accent px-4 py-2 text-sm text-white" @click="next">Next</button>
        <button v-else type="button" class="rounded bg-success px-4 py-2 text-sm text-white" @click="finish">Submit Enrollment</button>
      </div>
    </div>
  </div>
</template>
