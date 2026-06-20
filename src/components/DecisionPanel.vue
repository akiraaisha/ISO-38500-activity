<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  claimId: string
  memberName: string
  amount: number
}>()

const emit = defineEmits<{
  (e: 'decide', payload: { decision: 'approve' | 'deny'; reasonCode?: string; comment?: string }): void
  (e: 'cancel'): void
}>()

const decision = ref<'approve' | 'deny' | null>(null)
const reasonCode = ref('')
const comment = ref('')
const reasonCodes = ['Duplicate', 'Not Covered', 'Eligibility', 'Documentation', 'Timely Filing', 'Other']
const error = ref('')

function submit() {
  if (decision.value === 'deny' && !reasonCode.value) { error.value = 'Reason code required for denial'; return }
  if (!decision.value) { error.value = 'Select a decision'; return }
  error.value = ''
  emit('decide', { decision: decision.value, reasonCode: reasonCode.value || undefined, comment: comment.value })
}
</script>

<template>
  <form class="space-y-4 rounded-lg border border-border bg-surface p-4 shadow-sm" aria-labelledby="dec-h">
    <h3 id="dec-h" class="text-sm font-semibold text-base">Adjudication Decision</h3>
    <p class="text-sm text-muted">Claim <strong>{{ claimId }}</strong> · {{ memberName }} · ₱{{ amount.toLocaleString() }}</p>
    <fieldset class="space-y-2">
      <legend class="sr-only">Decision</legend>
      <label class="flex items-center gap-2">
        <input type="radio" v-model="decision" value="approve" aria-describedby="dec-h" />
        <span>Approve</span>
      </label>
      <label class="flex items-center gap-2">
        <input type="radio" v-model="decision" value="deny" />
        <span>Deny</span>
      </label>
    </fieldset>
    <div v-if="decision === 'deny'">
      <label class="mb-1 block text-sm" for="reason">Reason Code</label>
      <select id="reason" v-model="reasonCode" class="w-full rounded border border-border px-3 py-2 text-sm">
        <option value="" disabled>Select reason…</option>
        <option v-for="r in reasonCodes" :key="r" :value="r">{{ r }}</option>
      </select>
    </div>
    <div>
      <label class="mb-1 block text-sm" for="comment">Comment</label>
      <textarea id="comment" v-model="comment" rows="3" class="w-full rounded border border-border px-3 py-2 text-sm" placeholder="Optional note for audit trail" />
    </div>
    <p v-if="error" role="alert" class="text-sm text-danger">{{ error }}</p>
    <div class="flex justify-end gap-2 pt-2">
      <button type="button" class="rounded border border-border px-4 py-2 text-sm" @click="emit('cancel')">Cancel</button>
      <button type="button" class="rounded bg-accent px-4 py-2 text-sm text-white disabled:opacity-50" :disabled="!decision" @click="submit">Submit Decision</button>
    </div>
  </form>
</template>
