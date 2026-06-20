<script setup lang="ts">
import { ref } from 'vue'
import type { TreeNode } from '../types'

defineProps<{ nodes: TreeNode[]; selectedId?: string }>()
const emit = defineEmits<{ (e: 'select', id: string): void }>()
const expanded = ref<Set<string>>(new Set())

function toggle(id: string) {
  if (expanded.value.has(id)) expanded.value.delete(id)
  else expanded.value.add(id)
}
</script>

<template>
  <ul role="tree" aria-label="Organization structure" class="space-y-1 text-sm">
    <li v-for="node in nodes" :key="node.id" role="treeitem"
      :aria-expanded="node.children?.length ? expanded.has(node.id) : undefined" :aria-level="1">
      <div class="flex items-center gap-1 rounded px-2 py-1 transition"
        :class="selectedId === node.id ? 'bg-accent-soft font-medium' : 'hover:bg-slate-50'">
        <button v-if="node.children?.length" class="w-4 text-muted"
          :aria-label="`Expand ${node.name}`" @click="toggle(node.id)">
          {{ expanded.has(node.id) ? '▾' : '▸' }}
        </button>
        <span v-else class="w-4 text-muted" aria-hidden="true">•</span>
        <button class="flex-1 text-left" @click="emit('select', node.id)">
          {{ node.name }}
          <span class="ml-2 text-xs text-muted">{{ node.userCount || 0 }} users · {{ node.roleCount }} roles</span>
        </button>
      </div>
      <div v-if="node.children?.length && expanded.has(node.id)" class="ml-4 border-l border-border pl-2">
        <OrgTree :nodes="node.children" :selected-id="selectedId" @select="emit('select', $event)" />
      </div>
    </li>
  </ul>
</template>
