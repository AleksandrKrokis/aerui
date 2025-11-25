<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  info: any;
  loading: boolean;
}>();

const stats = computed(() => {
  if (!props.info) return null;

  const firstNode = Object.values(props.info)[0] as any;
  if (!firstNode) return null;

  return {
    objects: firstNode.objects || '0',
    replication_factor: firstNode.effective_replication_factor || firstNode.replication_factor || 'N/A',
    memory_used_bytes: firstNode.index_used_bytes || firstNode.memory_used_bytes || '0',
    storage_used_bytes: firstNode.data_used_bytes || firstNode.device_used_bytes || '0',
    stop_writes: firstNode.stop_writes === 'true',
    hwm_breached: firstNode.hwm_breached === 'true',
  };
});

function formatBytes(bytes: number | string): string {
  const b = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = b;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

function formatNumber(num: number | string): string {
  const n = typeof num === 'string' ? parseInt(num, 10) : num;
  return n.toLocaleString();
}
</script>

<template>
  <div>
    <div v-if="loading" class="text-center text-gray-500">
      Loading...
    </div>
    <div v-else-if="!stats" class="text-center text-gray-500">
      Select a namespace to view statistics
    </div>
    <div v-else class="grid grid-cols-2 md:grid-cols-3 gap-4">
      <div class="p-4 bg-gray-50 rounded-md">
        <div class="text-sm text-gray-600">Objects</div>
        <div class="text-2xl font-bold text-gray-900 mt-1">
          {{ formatNumber(stats.objects) }}
        </div>
      </div>

      <div class="p-4 bg-gray-50 rounded-md">
        <div class="text-sm text-gray-600">Replication Factor</div>
        <div class="text-2xl font-bold text-gray-900 mt-1">
          {{ stats.replication_factor }}
        </div>
      </div>

      <div class="p-4 bg-gray-50 rounded-md">
        <div class="text-sm text-gray-600">Memory Used</div>
        <div class="text-2xl font-bold text-gray-900 mt-1">
          {{ formatBytes(stats.memory_used_bytes) }}
        </div>
      </div>

      <div class="p-4 bg-gray-50 rounded-md">
        <div class="text-sm text-gray-600">Storage Used</div>
        <div class="text-2xl font-bold text-gray-900 mt-1">
          {{ formatBytes(stats.storage_used_bytes) }}
        </div>
      </div>

      <div class="p-4 rounded-md" :class="stats.stop_writes ? 'bg-red-50' : 'bg-green-50'">
        <div class="text-sm text-gray-600">Stop Writes</div>
        <div class="text-2xl font-bold mt-1" :class="stats.stop_writes ? 'text-red-600' : 'text-green-600'">
          {{ stats.stop_writes ? 'YES' : 'NO' }}
        </div>
      </div>

      <div class="p-4 rounded-md" :class="stats.hwm_breached ? 'bg-yellow-50' : 'bg-green-50'">
        <div class="text-sm text-gray-600">HWM Breached</div>
        <div class="text-2xl font-bold mt-1" :class="stats.hwm_breached ? 'text-yellow-600' : 'text-green-600'">
          {{ stats.hwm_breached ? 'YES' : 'NO' }}
        </div>
      </div>
    </div>
  </div>
</template>
